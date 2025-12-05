import { useState, useRef, useEffect } from "react";
import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Upload,
  X,
  Trash2,
  RefreshCw,
  Loader2,
  AlertCircle,
  Hourglass,
  Pencil,
} from "lucide-react";
import { ImportCallsModal } from "./ImportCallsModal";
import { cn } from "@/lib/utils";
import { formatDuration, formatFileSize } from "@/lib/formatters";
import {
  validateFile,
  validateFiles,
  checkDuplicate,
  MAX_FILES,
  type FileValidationResult,
} from "@/lib/validators";
import { getAgents } from "@/api/agents";
import { getCompanies } from "@/api/companies";
import { getProjects } from "@/api/projects";
import { ingestAudio } from "@/api/audio";
import type { Agent, Company, Project } from "@/types";

type FileStatus = "queued" | "validating" | "processing" | "done" | "failed";

interface SelectedFile {
  file: File;
  id: string;
  validation: FileValidationResult;
  duration: number | null; // in seconds
  status: FileStatus;
  progress: number; // 0-100
  callId?: string; // File ID returned from server after upload
}

interface MetadataValues {
  agentId: string | null;
  companyId: string | null;
  projectId: string | null;
}

interface UploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload?: (files: File[], metadata: MetadataValues) => Promise<void>;
}

type ImportCallsModalFile = {
  id: string;
  callDate: string;
  duration: string;
  agent: string;
  project: string;
  status: "Ready" | "Queued";
  fileId?: string;
};

/**
 * Get audio duration from file
 */
async function getAudioDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const audio = new Audio();
    const url = URL.createObjectURL(file);

    audio.addEventListener("loadedmetadata", () => {
      const duration = audio.duration;
      URL.revokeObjectURL(url);
      resolve(isNaN(duration) ? 0 : duration);
    });

    audio.addEventListener("error", () => {
      URL.revokeObjectURL(url);
      resolve(0);
    });

    audio.src = url;
  });
}

export function UploadModal({
  open,
  onOpenChange,
  onUpload,
}: UploadModalProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragCounterRef = useRef(0);
  // Ref to track latest selectedFiles state to avoid closure stale data in concurrent batches
  const selectedFilesRef = useRef<SelectedFile[]>([]);
  // Processing queue to ensure sequential processing and prevent race conditions
  const processingQueueRef = useRef<Promise<void>>(Promise.resolve());
  // Cancellation flag to prevent stale callbacks from executing after modal closes
  // Initialize to current open state to handle case where modal opens on mount
  const isModalOpenRef = useRef<boolean>(open);

  const updateSelectedFilesState = (
    updater: (prev: SelectedFile[]) => SelectedFile[]
  ) => {
    setSelectedFiles((prev) => {
      const updated = updater(prev);
      selectedFilesRef.current = updated;
      return updated;
    });
  };

  // Metadata state
  const [applyMetadataToAll, setApplyMetadataToAll] = useState(true);
  const [globalMetadata, setGlobalMetadata] = useState<MetadataValues>({
    agentId: null,
    companyId: null,
    projectId: null,
  });
  const [fileMetadata, setFileMetadata] = useState<
    Record<string, MetadataValues>
  >({});

  // Metadata options
  const [agents, setAgents] = useState<Agent[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingMetadata, setLoadingMetadata] = useState(false);

  // Files for ImportCallsModal
  const [importFiles, setImportFiles] = useState<ImportCallsModalFile[]>([]);

  // Individual file metadata editor
  const [editingFileId, setEditingFileId] = useState<string | null>(null);

  // Load metadata options
  useEffect(() => {
    if (open) {
      const loadMetadata = async () => {
        setLoadingMetadata(true);
        try {
          const [agentsData, companiesData, projectsData] = await Promise.all([
            getAgents().catch(() => []),
            getCompanies().catch(() => []),
            getProjects().catch(() => []),
          ]);
          // Check if modal is still open before updating state
          if (!isModalOpenRef.current) {
            return;
          }
          setAgents(Array.isArray(agentsData) ? agentsData : []);
          setCompanies(Array.isArray(companiesData) ? companiesData : []);
          setProjects(Array.isArray(projectsData) ? projectsData : []);
        } catch (error) {
          console.error("Failed to load metadata:", error);
        } finally {
          // Only update loading state if modal is still open
          if (isModalOpenRef.current) {
            setLoadingMetadata(false);
          }
        }
      };
      loadMetadata();
    } else {
      // Reset loading state when modal closes
      setLoadingMetadata(false);
    }
  }, [open]);

  // Keep ref in sync with state to avoid closure stale data
  React.useEffect(() => {
    selectedFilesRef.current = selectedFiles;
  }, [selectedFiles]);

  // Track modal open state and reset when modal closes
  React.useEffect(() => {
    isModalOpenRef.current = open;

    if (!open) {
      // Set cancellation flag immediately to prevent any pending callbacks from executing
      isModalOpenRef.current = false;
      setSelectedFiles([]);
      selectedFilesRef.current = [];
      // Reset processing queue - but note: existing callbacks will still execute,
      // they'll just be cancelled by the isModalOpenRef check
      processingQueueRef.current = Promise.resolve();
      setUploading(false);
      setUploadError(null);
      setIsDragging(false);
      dragCounterRef.current = 0;
      setApplyMetadataToAll(true);
      setGlobalMetadata({ agentId: null, companyId: null, projectId: null });
      setFileMetadata({});
      setImportFiles([]);
    }
  }, [open]);

  const generateFileId = () => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  const processFiles = async (
    files: FileList | File[],
    currentSelectedFiles: SelectedFile[]
  ): Promise<SelectedFile[]> => {
    const fileArray = Array.from(files);
    const newFiles: SelectedFile[] = [];
    // Use passed current state instead of closure to prevent race conditions
    // when multiple batches are processed concurrently
    const existingFiles = currentSelectedFiles.map((sf) => sf.file);

    for (const file of fileArray) {
      const fileValidation = validateFile(file);
      let validation = fileValidation;

      // FR2b: Check for duplicates (filename + size)
      if (validation.valid) {
        // Check against existing files in selectedFiles
        const duplicateCheck = checkDuplicate(file, existingFiles);
        if (!duplicateCheck.valid) {
          validation = duplicateCheck;
        } else {
          // Check against already-processed files in the same batch
          // Only check against files that have been processed before this one
          const batchFiles = newFiles.map((nf) => nf.file);
          const batchDuplicateCheck = checkDuplicate(file, batchFiles);
          if (!batchDuplicateCheck.valid) {
            validation = batchDuplicateCheck;
          }
        }
      }

      const fileId = generateFileId();

      // Start with validating status for valid files (per PRD requirement)
      let status: FileStatus = validation.valid ? "validating" : "failed";

      // Get duration
      let duration: number | null = null;
      if (validation.valid) {
        try {
          duration = await getAudioDuration(file);
          // Note: We can't cancel getAudioDuration mid-execution, but we check
          // isModalOpenRef before using the result in the calling code
          // After validation and duration extraction complete, move to queued
          status = "queued";
        } catch (error) {
          console.error("Failed to get duration:", error);
          // If duration extraction fails, set to failed
          status = "failed";
        }
      }

      newFiles.push({
        file,
        id: fileId,
        validation,
        duration,
        status,
        progress: 0,
      });
    }

    // Check batch validation if adding to existing files
    const allFiles = [...existingFiles, ...fileArray];
    const batchValidation = validateFiles(allFiles);

    // If batch validation fails, mark new files with batch error
    if (!batchValidation.valid) {
      return newFiles.map((nf) => ({
        ...nf,
        validation: {
          valid: nf.validation.valid,
          error: nf.validation.error || batchValidation.error,
        },
        status: "failed" as FileStatus,
      }));
    }

    return newFiles;
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current--;
    if (dragCounterRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    dragCounterRef.current = 0;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      // Convert FileList to array immediately for consistency and to ensure
      // we have a snapshot that won't be affected by any event cleanup
      const filesArray = Array.from(files);
      // Queue processing to ensure sequential execution and prevent race conditions
      // Each batch waits for previous batches to complete before processing
      processingQueueRef.current = processingQueueRef.current
        .then(async () => {
          // Check if modal is still open before processing
          if (!isModalOpenRef.current) {
            return;
          }
          // Get latest state synchronously before processing
          const currentFiles = selectedFilesRef.current;
          const newFiles = await processFiles(filesArray, currentFiles);
          // Check again after async operation (modal might have closed during processing)
          if (!isModalOpenRef.current) {
            return;
          }
          // Calculate updated value synchronously
          const updated = [...currentFiles, ...newFiles];
          // Update ref synchronously BEFORE state update to ensure next batch sees correct value
          selectedFilesRef.current = updated;
          // Update state with functional update to ensure we merge with latest state
          setSelectedFiles((prev) => {
            // Use functional updater for safety, but ref is already updated synchronously
            return [...prev, ...newFiles];
          });
          setUploadError(null);
        })
        .catch((error) => {
          // Check if modal is still open before handling error
          if (!isModalOpenRef.current) {
            return;
          }
          // Handle errors gracefully to prevent queue from breaking
          console.error("Error processing dropped files:", error);
          setUploadError(
            error instanceof Error
              ? error.message
              : "Failed to process files. Please try again."
          );
          // Return resolved promise to allow queue to continue processing
          return Promise.resolve();
        });
    }
  };

  const handleFileInputChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      // Convert FileList to array immediately to prevent it from being cleared
      // when the input value is reset below (FileList gets cleared when input.value = "")
      const filesArray = Array.from(files);
      // Queue processing to ensure sequential execution and prevent race conditions
      // Each batch waits for previous batches to complete before processing
      processingQueueRef.current = processingQueueRef.current
        .then(async () => {
          // Check if modal is still open before processing
          if (!isModalOpenRef.current) {
            return;
          }
          // Get latest state synchronously before processing
          const currentFiles = selectedFilesRef.current;
          const newFiles = await processFiles(filesArray, currentFiles);
          // Check again after async operation (modal might have closed during processing)
          if (!isModalOpenRef.current) {
            return;
          }
          // Calculate updated value synchronously
          const updated = [...currentFiles, ...newFiles];
          // Update ref synchronously BEFORE state update to ensure next batch sees correct value
          selectedFilesRef.current = updated;
          // Update state with functional update to ensure we merge with latest state
          setSelectedFiles((prev) => {
            // Use functional updater for safety, but ref is already updated synchronously
            return [...prev, ...newFiles];
          });
          setUploadError(null);
        })
        .catch((error) => {
          // Check if modal is still open before handling error
          if (!isModalOpenRef.current) {
            return;
          }
          // Handle errors gracefully to prevent queue from breaking
          console.error("Error processing selected files:", error);
          setUploadError(
            error instanceof Error
              ? error.message
              : "Failed to process files. Please try again."
          );
          // Return resolved promise to allow queue to continue processing
          return Promise.resolve();
        });
    }
    // Reset input to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleFileClick();
    }
  };

  const handleRemoveFile = (id: string) => {
    updateSelectedFilesState((prev) => prev.filter((f) => f.id !== id));
    const newFileMetadata = { ...fileMetadata };
    delete newFileMetadata[id];
    setFileMetadata(newFileMetadata);
    setUploadError(null);
  };

  const handleSaveFileMetadata = (fileId: string, metadata: MetadataValues) => {
    setFileMetadata((prev) => ({
      ...prev,
      [fileId]: metadata,
    }));
    // Don't close modal here - let user close it explicitly with Close button
  };

  const handleRetryFile = async (id: string) => {
    const file = selectedFiles.find((f) => f.id === id);
    if (!file) return;

    // Get all other files (excluding the one being retried)
    const otherFiles = selectedFiles
      .filter((f) => f.id !== id)
      .map((sf) => sf.file);

    // Validate file
    const fileValidation = validateFile(file.file);
    let validation = fileValidation;

    // FR2b: Check for duplicates against other files
    if (validation.valid) {
      const duplicateCheck = checkDuplicate(file.file, otherFiles);
      if (!duplicateCheck.valid) {
        validation = duplicateCheck;
      }
    }

    updateSelectedFilesState((prev) =>
      prev.map((f) =>
        f.id === id
          ? {
              ...f,
              status: validation.valid
                ? ("queued" as FileStatus)
                : ("failed" as FileStatus),
              progress: 0,
              validation,
            }
          : f
      )
    );
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  /**
   * Transform selected files to ImportCallsModal format
   */
  const transformFilesForImportModal = (
    files: SelectedFile[],
    metadata: MetadataValues,
    agentsList: Agent[],
    projectsList: Project[]
  ): ImportCallsModalFile[] => {
    // Include all uploaded files, not just completed ones
    return files.map((selectedFile) => {
      // Find agent by ID
      const agent = agentsList.find((a) => a.id === metadata.agentId);
      const agentName = agent
        ? `${agent.firstname} ${agent.lastname}`
        : metadata.agentId || "Unknown";

      // Find project by ID
      const project = projectsList.find((p) => p.id === metadata.projectId);
      const projectName = project?.name || metadata.projectId || "Unknown";

      // Format duration
      const durationStr =
        selectedFile.duration !== null && selectedFile.duration !== undefined
          ? formatDuration(selectedFile.duration)
          : "-";

      // Format call date (use current date/time)
      const now = new Date();
      const callDate = `${now.getFullYear()}-${String(
        now.getMonth() + 1
      ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(
        now.getHours()
      ).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

      // Map status
      const status: "Ready" | "Queued" =
        selectedFile.status === "done" ? "Ready" : "Queued";

      return {
        id: selectedFile.id,
        callDate,
        duration: durationStr,
        agent: agentName,
        project: projectName,
        status,
        fileId: selectedFile.callId,
      };
    });
  };

  const handleUpload = async () => {
    const validFiles = selectedFiles.filter(
      (sf) => sf.validation.valid && sf.status !== "failed"
    );
    const files = validFiles.map((sf) => sf.file);

    if (files.length === 0) {
      setUploadError("Please select at least one valid file to upload.");
      return;
    }

    // Final batch validation
    const batchValidation = validateFiles(files);
    if (!batchValidation.valid) {
      setUploadError(batchValidation.error || "Validation failed");
      return;
    }

    // Get metadata for each file
    const getFileMetadata = (fileId: string): MetadataValues => {
      if (applyMetadataToAll) {
        return globalMetadata;
      }
      return fileMetadata[fileId] || globalMetadata;
    };

    // Validate all files have complete metadata
    const filesWithMetadata = validFiles.map((vf) => ({
      file: vf,
      metadata: getFileMetadata(vf.id),
    }));

    const incompleteMetadata = filesWithMetadata.find(
      (f) =>
        !f.metadata.agentId || !f.metadata.companyId || !f.metadata.projectId
    );

    if (incompleteMetadata) {
      setUploadError(
        "Please select Company, Project, and Agent metadata for all files."
      );
      return;
    }

    // Start upload
    setUploading(true);
    setUploadError(null);
    setSelectedFiles((prev) =>
      prev.map((f) =>
        validFiles.some((vf) => vf.id === f.id)
          ? { ...f, status: "processing" as FileStatus, progress: 0 }
          : f
      )
    );

    try {
      // Create a map of file names to file IDs for matching responses
      const fileNameToFileIdMap = new Map<string, string>();
      validFiles.forEach((vf) => {
        fileNameToFileIdMap.set(vf.file.name, vf.id);
      });

      // Group files by metadata when applyMetadataToAll is false
      let allResponses: import("@/types").IngestAudioResponse;

      if (applyMetadataToAll) {
        // Single batch upload with global metadata
        const metadata = globalMetadata;
        allResponses = await ingestAudio(
          files,
          {
            agentId: metadata.agentId!,
            companyId: metadata.companyId!,
            projectId: metadata.projectId!,
          },
          {
            onProgress: (fileIndex, progress) => {
              if (!isModalOpenRef.current) return;
              if (fileIndex < validFiles.length) {
                const fileId = validFiles[fileIndex].id;
                setSelectedFiles((prev) =>
                  prev.map((f) => (f.id === fileId ? { ...f, progress } : f))
                );
              }
            },
            onFileStart: (fileIndex) => {
              if (!isModalOpenRef.current) return;
              if (fileIndex < validFiles.length) {
                const fileId = validFiles[fileIndex].id;
                setSelectedFiles((prev) =>
                  prev.map((f) =>
                    f.id === fileId
                      ? {
                          ...f,
                          status: "processing" as FileStatus,
                          progress: 0,
                        }
                      : f
                  )
                );
              }
            },
            onFileComplete: (fileIndex, callId) => {
              if (!isModalOpenRef.current) return;
              if (fileIndex < validFiles.length) {
                const fileId = validFiles[fileIndex].id;
                setSelectedFiles((prev) =>
                  prev.map((f) =>
                    f.id === fileId
                      ? {
                          ...f,
                          status: "done" as FileStatus,
                          progress: 100,
                          callId,
                        }
                      : f
                  )
                );
              }
            },
            onFileError: (fileIndex, _error) => {
              if (!isModalOpenRef.current) return;
              if (fileIndex < validFiles.length) {
                const fileId = validFiles[fileIndex].id;
                setSelectedFiles((prev) =>
                  prev.map((f) =>
                    f.id === fileId
                      ? { ...f, status: "failed" as FileStatus }
                      : f
                  )
                );
              }
            },
          }
        );
      } else {
        // Group files by metadata and upload each group separately
        const metadataGroups = new Map<string, typeof filesWithMetadata>();

        filesWithMetadata.forEach((item) => {
          const metadataKey = `${item.metadata.agentId}|${item.metadata.companyId}|${item.metadata.projectId}`;
          if (!metadataGroups.has(metadataKey)) {
            metadataGroups.set(metadataKey, []);
          }
          metadataGroups.get(metadataKey)!.push(item);
        });

        // Upload each group sequentially
        const groupResponses: import("@/types").IngestAudioResponse[] = [];

        for (const [metadataKey, group] of metadataGroups) {
          if (!isModalOpenRef.current) return;

          const [agentId, companyId, projectId] = metadataKey.split("|");
          const groupFiles = group.map((item) => item.file.file);
          const groupFileIds = group.map((item) => item.file.id);

          const groupResponse = await ingestAudio(
            groupFiles,
            {
              agentId: agentId!,
              companyId: companyId!,
              projectId: projectId!,
            },
            {
              onProgress: (fileIndex, progress) => {
                if (!isModalOpenRef.current) return;
                if (fileIndex < groupFileIds.length) {
                  const fileId = groupFileIds[fileIndex];
                  setSelectedFiles((prev) =>
                    prev.map((f) => (f.id === fileId ? { ...f, progress } : f))
                  );
                }
              },
              onFileStart: (fileIndex) => {
                if (!isModalOpenRef.current) return;
                if (fileIndex < groupFileIds.length) {
                  const fileId = groupFileIds[fileIndex];
                  setSelectedFiles((prev) =>
                    prev.map((f) =>
                      f.id === fileId
                        ? {
                            ...f,
                            status: "processing" as FileStatus,
                            progress: 0,
                          }
                        : f
                    )
                  );
                }
              },
              onFileComplete: (fileIndex, callId) => {
                if (!isModalOpenRef.current) return;
                if (fileIndex < groupFileIds.length) {
                  const fileId = groupFileIds[fileIndex];
                  setSelectedFiles((prev) =>
                    prev.map((f) =>
                      f.id === fileId
                        ? {
                            ...f,
                            status: "done" as FileStatus,
                            progress: 100,
                            callId,
                          }
                        : f
                    )
                  );
                }
              },
              onFileError: (fileIndex, _error) => {
                if (!isModalOpenRef.current) return;
                if (fileIndex < groupFileIds.length) {
                  const fileId = groupFileIds[fileIndex];
                  setSelectedFiles((prev) =>
                    prev.map((f) =>
                      f.id === fileId
                        ? { ...f, status: "failed" as FileStatus }
                        : f
                    )
                  );
                }
              },
            }
          );

          groupResponses.push(groupResponse);
        }

        // Merge all group responses into a single response
        const mergedResults: import("@/types").IngestAudioResult[] = [];
        let totalSuccessful = 0;
        let totalFailed = 0;
        const allErrors: string[] = [];

        groupResponses.forEach((response) => {
          mergedResults.push(...response.results);
          totalSuccessful += response.successful;
          totalFailed += response.failed;
          if (response.errors) {
            allErrors.push(...response.errors);
          }
        });

        allResponses = {
          transactionId: groupResponses[0]?.transactionId || "",
          totalFiles: validFiles.length,
          successful: totalSuccessful,
          failed: totalFailed,
          results: mergedResults,
          errors: allErrors,
        };
      }

      // Check if modal is still open before processing response
      if (!isModalOpenRef.current) {
        return;
      }

      // Also update callIds from response results (in case callbacks didn't fire)
      allResponses.results.forEach((result) => {
        if (!isModalOpenRef.current) {
          return;
        }
        const fileId = fileNameToFileIdMap.get(result.fileName);
        if (fileId) {
          setSelectedFiles((prev) =>
            prev.map((f) =>
              f.id === fileId
                ? {
                    ...f,
                    callId: result.callId,
                    status: "done" as FileStatus,
                    progress: 100,
                  }
                : f
            )
          );
        }
      });

      // Check again before calling onUpload callback
      if (!isModalOpenRef.current) {
        return;
      }

      // Call onUpload callback if provided (for backward compatibility)
      // Use the first file's metadata for backward compatibility
      if (onUpload) {
        const firstMetadata = filesWithMetadata[0]?.metadata || globalMetadata;
        await onUpload(files, firstMetadata);
      }

      // Final check before opening import modal
      if (!isModalOpenRef.current) {
        return;
      }

      // Transform files for ImportCallsModal using response data
      // Build a map of updated files with callIds from response and per-file metadata
      const filesWithCallIds = validFiles.map((vf) => {
        const result = allResponses.results.find(
          (r) => r.fileName === vf.file.name
        );
        return {
          ...vf,
          callId: result?.callId || vf.callId,
          status: result ? ("done" as FileStatus) : vf.status,
          progress: result ? 100 : vf.progress,
        };
      });

      // Transform files with per-file metadata
      const transformedFiles = filesWithCallIds.map((fileWithCallId) => {
        const fileMetadataForTransform = getFileMetadata(fileWithCallId.id);
        const transformed = transformFilesForImportModal(
          [fileWithCallId],
          fileMetadataForTransform,
          agents,
          projects
        );
        return transformed[0];
      });

      // Check again before setting import files and opening modal
      if (!isModalOpenRef.current) {
        return;
      }
      setImportFiles(transformedFiles);

      // Open Import Calls Modal after successful upload
      setIsImportModalOpen(true);
    } catch (error) {
      // Check if modal is still open before handling error
      if (!isModalOpenRef.current) {
        return;
      }
      setUploadError(
        error instanceof Error
          ? error.message
          : "Upload failed. Please try again."
      );
      setSelectedFiles((prev) =>
        prev.map((f) =>
          validFiles.some((vf) => vf.id === f.id)
            ? { ...f, status: "failed" as FileStatus }
            : f
        )
      );
    } finally {
      // Only update uploading state if modal is still open
      if (isModalOpenRef.current) {
        setUploading(false);
      }
    }
  };

  // const getStatusIcon = (status: FileStatus) => {
  //   switch (status) {
  //     case 'completed':
  //       return <CheckCircle2 className="w-6 h-6 text-emerald-600" />
  //     case 'uploading':
  //       return <Loader2 className="w-6 h-6 text-slate-500 animate-spin" />
  //     case 'validating':
  //       return <Hourglass className="w-6 h-6 text-slate-500" />
  //     case 'failed':
  //       return <X className="w-6 h-6 text-red-500" />
  //     default:
  //       return null
  //   }
  // }

  const getStatusText = (status: FileStatus) => {
    switch (status) {
      case "done":
        return "Done";
      case "processing":
        return "Processing";
      case "validating":
        return "Validating";
      case "failed":
        return "Failed";
      case "queued":
        return "Queued";
      default:
        return "Queued";
    }
  };

  const validFiles = selectedFiles.filter(
    (sf) => sf.validation.valid && sf.status !== "failed"
  );

  // Check metadata is complete for all files
  const getFileMetadataForCheck = (fileId: string): MetadataValues => {
    if (applyMetadataToAll) {
      return globalMetadata;
    }
    return fileMetadata[fileId] || globalMetadata;
  };

  const hasCompleteMetadata = validFiles.every((vf) => {
    const metadata = getFileMetadataForCheck(vf.id);
    return metadata.agentId && metadata.companyId && metadata.projectId;
  });

  const canUpload = validFiles.length > 0 && !uploading && hasCompleteMetadata;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 gap-0 sm:rounded-lg max-h-[90vh] overflow-hidden flex flex-col w-[860px] max-w-[860px] [&>button]:absolute [&>button]:right-4 [&>button]:top-4">
        <DialogHeader className="px-6 pt-6 pb-4 flex-shrink-0 relative">
          <DialogTitle className="text-lg font-semibold text-foreground">
            Upload Audio Files
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 pb-6 flex-1 overflow-y-auto space-y-4">
          {/* Upload Status Announcements */}
          <div
            aria-live="polite"
            aria-atomic="true"
            className="sr-only"
            role="status"
          >
            {uploading && (
              <span>
                Uploading {validFiles.length} file
                {validFiles.length !== 1 ? "s" : ""}
              </span>
            )}
            {selectedFiles.some((f) => f.status === "done") && (
              <span>
                {selectedFiles.filter((f) => f.status === "done").length} file
                {selectedFiles.filter((f) => f.status === "done").length !== 1
                  ? "s"
                  : ""}{" "}
                uploaded successfully
              </span>
            )}
            {selectedFiles.some((f) => f.status === "failed") && (
              <span>
                {selectedFiles.filter((f) => f.status === "failed").length} file
                {selectedFiles.filter((f) => f.status === "failed").length !== 1
                  ? "s"
                  : ""}{" "}
                failed to upload
              </span>
            )}
          </div>

          {/* Upload Area */}
          <div
            className={cn(
              "border-2 border-dashed rounded-lg p-12 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors min-h-[160px]",
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50 bg-background",
              uploading && "opacity-50 cursor-not-allowed"
            )}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={uploading ? undefined : handleFileClick}
            onKeyDown={handleKeyDown}
            role="button"
            tabIndex={0}
            aria-label="Upload audio files"
          >
            <div className="w-12 h-12 p-2 bg-card rounded-md border border-border flex items-center justify-center">
              <Upload className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-foreground">Upload Files</p>
              <p className="text-sm font-normal text-foreground">
                Drag and Drop or click to upload
              </p>
            </div>
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".mp3,audio/mpeg"
            multiple
            onChange={handleFileInputChange}
            className="hidden"
            disabled={uploading}
            aria-label="File input"
          />

          {/* File List */}
          {selectedFiles.length > 0 && (
            <>
              <div className="text-sm font-bold text-foreground">
                Files Selected:
              </div>

              <div className="inline-flex justify-start items-start">
                {/* # Column */}
                <div className="w-9 inline-flex flex-col justify-start items-center">
                  <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
                    <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
                      #
                    </div>
                  </div>
                  {selectedFiles.map((selectedFile, index) => (
                    <div
                      key={selectedFile.id}
                      className="self-stretch h-11 p-3 border-b border-border inline-flex justify-start items-center gap-2"
                    >
                      <div className="flex-1 justify-start text-foreground text-sm font-normal leading-5 line-clamp-1">
                        {index + 1}
                      </div>
                    </div>
                  ))}
                </div>

                {/* File Name Column */}
                <div className="w-64 inline-flex flex-col justify-start items-center">
                  <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
                    <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
                      File Name
                    </div>
                  </div>
                  {selectedFiles.map((selectedFile) => (
                    <div
                      key={selectedFile.id}
                      className="self-stretch h-11 p-3 border-b border-border inline-flex justify-start items-center gap-2"
                    >
                      <div className="flex-1 justify-start text-foreground text-sm font-normal leading-5 line-clamp-1">
                        {selectedFile.file.name}
                      </div>
                    </div>
                  ))}
                </div>

                {/* File Size Column */}
                <div className="w-24 inline-flex flex-col justify-start items-start">
                  <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
                    <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
                      File Size
                    </div>
                  </div>
                  {selectedFiles.map((selectedFile) => (
                    <div
                      key={selectedFile.id}
                      className="self-stretch h-11 p-3 border-b border-border inline-flex justify-start items-center gap-2"
                    >
                      <div className="flex-1 justify-start text-foreground text-sm font-normal leading-5 line-clamp-1">
                        {formatFileSize(selectedFile.file.size)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Duration Column */}
                <div className="w-20 inline-flex flex-col justify-start items-start">
                  <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
                    <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
                      Duration
                    </div>
                  </div>
                  {selectedFiles.map((selectedFile) => (
                    <div
                      key={selectedFile.id}
                      className="self-stretch h-11 p-3 border-b border-border inline-flex justify-start items-center gap-2"
                    >
                      <div className="flex-1 justify-start text-foreground text-sm font-normal leading-5 line-clamp-1">
                        {selectedFile.duration !== null &&
                        selectedFile.duration !== undefined
                          ? formatDuration(selectedFile.duration)
                          : "-"}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Status Column */}
                <div className="w-32 inline-flex flex-col justify-start items-start">
                  <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
                    <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
                      Status
                    </div>
                  </div>
                  {selectedFiles.map((selectedFile) => (
                    <div
                      key={selectedFile.id}
                      className="self-stretch h-11 px-3 py-2.5 border-b border-border inline-flex justify-start items-center gap-1.5"
                    >
                      <div className="size-6 relative overflow-hidden">
                        {selectedFile.status === "done" && (
                          <svg
                            width="18"
                            height="13"
                            viewBox="0 0 18 13"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="absolute left-0 top-1.5"
                          >
                            <path
                              d="M16.2929 0.292893C16.6834 -0.0976311 17.3164 -0.0976311 17.707 0.292893C18.0975 0.683418 18.0975 1.31643 17.707 1.70696L6.70696 12.707C6.31643 13.0975 5.68342 13.0975 5.29289 12.707L0.292893 7.70696C-0.0976311 7.31643 -0.0976311 6.68342 0.292893 6.29289C0.683418 5.90237 1.31643 5.90237 1.70696 6.29289L5.99992 10.5859L16.2929 0.292893Z"
                              fill="#009951"
                            />
                          </svg>
                        )}
                        {selectedFile.status === "processing" && (
                          <Loader2 className="size-5 left-[2px] top-[2px] absolute text-slate-500 animate-spin" />
                        )}
                        {selectedFile.status === "failed" && (
                          <X className="size-6 text-red-500" />
                        )}
                        {selectedFile.status === "validating" && (
                          <Hourglass className="size-6 text-slate-500" />
                        )}
                        {selectedFile.status === "queued" && (
                          <Hourglass className="size-6 text-slate-500" />
                        )}
                      </div>
                      <div className="justify-start text-foreground text-sm font-normal leading-5 line-clamp-1">
                        {getStatusText(selectedFile.status)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Progress Column */}
                <div className="w-28 inline-flex flex-col justify-start items-start">
                  <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
                    <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
                      Progress
                    </div>
                  </div>
                  {selectedFiles.map((selectedFile) => (
                    <div
                      key={selectedFile.id}
                      className="self-stretch h-11 px-3 py-2.5 border-b border-border inline-flex justify-start items-center gap-1.5"
                    >
                      {selectedFile.status === "failed" ? (
                        <div className="justify-start text-foreground text-sm font-normal leading-5 line-clamp-1">
                          -
                        </div>
                      ) : (
                        <>
                          <div className="w-12 h-3 relative">
                            <div className="w-12 h-3 left-0 top-0 absolute outline outline-1 outline-border" />
                            <div
                              className="h-3 left-[-0.50px] top-[-0.50px] absolute bg-primary"
                              style={{
                                width: `${
                                  (selectedFile.progress / 100) * 48
                                }px`,
                              }}
                            />
                          </div>
                          <div className="justify-start text-foreground text-sm font-normal leading-5 line-clamp-1">
                            {selectedFile.progress}%
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>

                {/* Actions Column */}
                <div className="inline-flex flex-col justify-start items-start">
                  <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
                    <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
                      Actions
                    </div>
                  </div>
                  {selectedFiles.map((selectedFile) => (
                    <div
                      key={selectedFile.id}
                      className={cn(
                        "self-stretch h-11 px-3 py-2.5 border-b border-border inline-flex items-center gap-1.5",
                        selectedFile.status === "failed"
                          ? "justify-start"
                          : "justify-center"
                      )}
                    >
                      <div className="flex justify-start items-center gap-3">
                        {!applyMetadataToAll && (
                          <button
                            onClick={() => setEditingFileId(selectedFile.id)}
                            className="size-6 relative overflow-hidden flex items-center justify-center hover:opacity-70"
                            disabled={uploading}
                            aria-label={`Edit metadata for ${selectedFile.file.name}`}
                          >
                            <Pencil className="size-6 text-slate-500" />
                          </button>
                        )}
                        {selectedFile.status === "failed" && (
                          <button
                            onClick={() => handleRetryFile(selectedFile.id)}
                            className="size-6 relative overflow-hidden flex items-center justify-center hover:opacity-70"
                            aria-label="Retry upload"
                          >
                            <RefreshCw className="size-6 text-slate-500" />
                          </button>
                        )}
                        <button
                          onClick={() => handleRemoveFile(selectedFile.id)}
                          className="size-6 relative overflow-hidden flex items-center justify-center hover:opacity-70"
                          disabled={uploading}
                          aria-label={`Remove ${selectedFile.file.name}`}
                        >
                          <Trash2 className="size-6 text-slate-500" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Batch Size */}
              {selectedFiles.length > 0 && (
                <div className="text-sm font-medium text-foreground">
                  Total batch size:{" "}
                  {formatFileSize(
                    selectedFiles.reduce((sum, sf) => sum + sf.file.size, 0)
                  )}
                </div>
              )}

              {/* Metadata Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={applyMetadataToAll}
                    onCheckedChange={setApplyMetadataToAll}
                    className="data-[state=checked]:bg-primary"
                  />
                  <div className="text-sm font-medium text-foreground">
                    Apply Metadata to all files
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-foreground">
                      Company
                    </div>
                    <Select
                      value={globalMetadata.companyId || ""}
                      onValueChange={(value) =>
                        setGlobalMetadata((prev) => ({
                          ...prev,
                          companyId: value,
                        }))
                      }
                      disabled={loadingMetadata}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select Company..." />
                      </SelectTrigger>
                      <SelectContent>
                        {companies.map((company) => (
                          <SelectItem key={company.id} value={company.id}>
                            {company.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium text-foreground">
                      Project
                    </div>
                    <Select
                      value={globalMetadata.projectId || ""}
                      onValueChange={(value) =>
                        setGlobalMetadata((prev) => ({
                          ...prev,
                          projectId: value,
                        }))
                      }
                      disabled={loadingMetadata}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select Project..." />
                      </SelectTrigger>
                      <SelectContent>
                        {projects.map((project) => (
                          <SelectItem key={project.id} value={project.id}>
                            {project.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium text-foreground">
                      Agent
                    </div>
                    <Select
                      value={globalMetadata.agentId || ""}
                      onValueChange={(value) =>
                        setGlobalMetadata((prev) => ({
                          ...prev,
                          agentId: value,
                        }))
                      }
                      disabled={loadingMetadata}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select Agent..." />
                      </SelectTrigger>
                      <SelectContent>
                        {agents.map((agent) => (
                          <SelectItem key={agent.id} value={agent.id}>
                            {agent.firstname} {agent.lastname}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <div className="text-sm font-bold text-foreground">
                    Individual Metadata Overrides: (click
                  </div>
                  <Pencil className="w-4 h-4" />
                  <div className="text-sm font-bold text-foreground">
                    to edit per file)
                  </div>
                </div>

                <div className="text-sm">
                  <span className="font-bold text-foreground">Limits:</span>
                  <span className="font-normal text-foreground">
                    {" "}
                    Max {MAX_FILES} files / 25 min per call. Unsupported formats
                    (.zip, .ogg) blocked.
                  </span>
                </div>
              </div>
            </>
          )}

          {/* Upload Error */}
          {uploadError && (
            <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <AlertCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
              <p className="text-sm text-destructive">{uploadError}</p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t flex justify-end gap-2 flex-shrink-0">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={uploading}
            className="px-4 py-2"
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            disabled={!canUpload}
            className="px-4 py-2"
          >
            Upload
          </Button>
        </div>
      </DialogContent>

      {/* Import Calls Modal */}
      <ImportCallsModal
        open={isImportModalOpen}
        onOpenChange={setIsImportModalOpen}
        files={importFiles}
        onImportComplete={() => {
          // Close ImportCallsModal
          setIsImportModalOpen(false);
          // Close UploadModal and return to Call Library
          onOpenChange(false);
        }}
      />

      {/* Individual File Metadata Editor Modal */}
      {editingFileId && (
        <Dialog
          open={!!editingFileId}
          onOpenChange={(open) => !open && setEditingFileId(null)}
        >
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit File Metadata</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {(() => {
                const file = selectedFiles.find((f) => f.id === editingFileId);
                const currentMetadata = fileMetadata[editingFileId] || {
                  agentId: null,
                  companyId: null,
                  projectId: null,
                };
                return (
                  <>
                    <div className="text-sm font-medium text-muted-foreground mb-2">
                      {file?.file.name}
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-foreground">
                          Company
                        </div>
                        <Select
                          value={currentMetadata.companyId || ""}
                          onValueChange={(value) =>
                            handleSaveFileMetadata(editingFileId, {
                              ...currentMetadata,
                              companyId: value,
                            })
                          }
                          disabled={loadingMetadata}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Company..." />
                          </SelectTrigger>
                          <SelectContent>
                            {companies.map((company) => (
                              <SelectItem key={company.id} value={company.id}>
                                {company.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <div className="text-sm font-medium text-foreground">
                          Project
                        </div>
                        <Select
                          value={currentMetadata.projectId || ""}
                          onValueChange={(value) =>
                            handleSaveFileMetadata(editingFileId, {
                              ...currentMetadata,
                              projectId: value,
                            })
                          }
                          disabled={loadingMetadata}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Project..." />
                          </SelectTrigger>
                          <SelectContent>
                            {projects.map((project) => (
                              <SelectItem key={project.id} value={project.id}>
                                {project.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <div className="text-sm font-medium text-foreground">
                          Agent
                        </div>
                        <Select
                          value={currentMetadata.agentId || ""}
                          onValueChange={(value) =>
                            handleSaveFileMetadata(editingFileId, {
                              ...currentMetadata,
                              agentId: value,
                            })
                          }
                          disabled={loadingMetadata}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Agent..." />
                          </SelectTrigger>
                          <SelectContent>
                            {agents.map((agent) => (
                              <SelectItem key={agent.id} value={agent.id}>
                                {agent.firstname} {agent.lastname}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                      <Button
                        variant="outline"
                        onClick={() => setEditingFileId(null)}
                      >
                        Close
                      </Button>
                    </div>
                  </>
                );
              })()}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </Dialog>
  );
}
