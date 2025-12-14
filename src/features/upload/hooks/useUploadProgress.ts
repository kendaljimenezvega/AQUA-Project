import { useState, useRef, useCallback } from "react";
import { ingestAudio } from "@/api/audio";
import type { SelectedFile, MetadataValues, ImportCallsModalFile } from "../types";
import type { Agent, Project } from "@/types";
import { transformFilesForImportModal } from "../utils/file-transform";

export function useUploadProgress() {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const isModalOpenRef = useRef<boolean>(false);

  const setModalOpen = (open: boolean) => {
    isModalOpenRef.current = open;
    if (!open) {
      setUploading(false);
      setUploadError(null);
    }
  };

  const updateFileProgress = (
    fileId: string,
    updates: Partial<SelectedFile>,
    setSelectedFiles: (updater: (prev: SelectedFile[]) => SelectedFile[]) => void
  ) => {
    if (!isModalOpenRef.current) return;
    setSelectedFiles((prev) =>
      prev.map((f) => (f.id === fileId ? { ...f, ...updates } : f))
    );
  };

  const uploadFiles = useCallback(async (
    validFiles: SelectedFile[],
    getFileMetadata: (fileId: string) => MetadataValues,
    applyMetadataToAll: boolean,
    agents: Agent[],
    projects: Project[],
    setSelectedFiles: (updater: (prev: SelectedFile[]) => SelectedFile[]) => void
  ): Promise<{
    success: boolean;
    importFiles?: ImportCallsModalFile[];
    error?: string;
  }> => {
    const files = validFiles.map((sf) => sf.file);

    if (files.length === 0) {
      setUploadError("Please select at least one valid file to upload.");
      return { success: false, error: "No valid files" };
    }

    setUploading(true);
    setUploadError(null);
    setSelectedFiles((prev) =>
      prev.map((f) =>
        validFiles.some((vf) => vf.id === f.id)
          ? { ...f, status: "processing" as const, progress: 0 }
          : f
      )
    );

    try {
      const fileNameToFileIdMap = new Map<string, string>();
      validFiles.forEach((vf) => {
        fileNameToFileIdMap.set(vf.file.name, vf.id);
      });

      let allResponses: import("@/types").IngestAudioResponse;

      if (applyMetadataToAll) {
        const metadata = getFileMetadata(validFiles[0].id);
        allResponses = await ingestAudio(
          files,
          {
            agentId: metadata.agentId!,
            companyId: metadata.companyId!,
            projectId: metadata.projectId!,
          },
          {
            onProgress: (fileIndex, progress) => {
              if (fileIndex < validFiles.length) {
                const fileId = validFiles[fileIndex].id;
                updateFileProgress(fileId, { progress }, setSelectedFiles);
              }
            },
            onFileStart: (fileIndex) => {
              if (fileIndex < validFiles.length) {
                const fileId = validFiles[fileIndex].id;
                updateFileProgress(
                  fileId,
                  { status: "processing", progress: 0 },
                  setSelectedFiles
                );
              }
            },
            onFileComplete: (fileIndex, callId) => {
              if (fileIndex < validFiles.length) {
                const fileId = validFiles[fileIndex].id;
                updateFileProgress(
                  fileId,
                  { status: "done", progress: 100, callId },
                  setSelectedFiles
                );
              }
            },
            onFileError: (fileIndex) => {
              if (fileIndex < validFiles.length) {
                const fileId = validFiles[fileIndex].id;
                updateFileProgress(fileId, { status: "failed" }, setSelectedFiles);
              }
            },
          }
        );
      } else {
        const filesWithMetadata = validFiles.map((vf) => ({
          file: vf,
          metadata: getFileMetadata(vf.id),
        }));

        const metadataGroups = new Map<string, typeof filesWithMetadata>();
        filesWithMetadata.forEach((item) => {
          const metadataKey = `${item.metadata.agentId}|${item.metadata.companyId}|${item.metadata.projectId}`;
          if (!metadataGroups.has(metadataKey)) {
            metadataGroups.set(metadataKey, []);
          }
          metadataGroups.get(metadataKey)!.push(item);
        });

        const groupResponses: import("@/types").IngestAudioResponse[] = [];

        for (const [metadataKey, group] of metadataGroups) {
          if (!isModalOpenRef.current) {
            return { success: false, error: "Modal closed" };
          }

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
                if (fileIndex < groupFileIds.length) {
                  const fileId = groupFileIds[fileIndex];
                  updateFileProgress(fileId, { progress }, setSelectedFiles);
                }
              },
              onFileStart: (fileIndex) => {
                if (fileIndex < groupFileIds.length) {
                  const fileId = groupFileIds[fileIndex];
                  updateFileProgress(
                    fileId,
                    { status: "processing", progress: 0 },
                    setSelectedFiles
                  );
                }
              },
              onFileComplete: (fileIndex, callId) => {
                if (fileIndex < groupFileIds.length) {
                  const fileId = groupFileIds[fileIndex];
                  updateFileProgress(
                    fileId,
                    { status: "done", progress: 100, callId },
                    setSelectedFiles
                  );
                }
              },
              onFileError: (fileIndex) => {
                if (fileIndex < groupFileIds.length) {
                  const fileId = groupFileIds[fileIndex];
                  updateFileProgress(fileId, { status: "failed" }, setSelectedFiles);
                }
              },
            }
          );

          groupResponses.push(groupResponse);
        }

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

      if (!isModalOpenRef.current) {
        return { success: false, error: "Modal closed" };
      }

      allResponses.results.forEach((result) => {
        if (!isModalOpenRef.current) return;
        const fileId = fileNameToFileIdMap.get(result.fileName);
        if (fileId) {
          updateFileProgress(
            fileId,
            { callId: result.callId, status: "done", progress: 100 },
            setSelectedFiles
          );
        }
      });

      if (!isModalOpenRef.current) {
        return { success: false, error: "Modal closed" };
      }

      const filesWithCallIds = validFiles.map((vf) => {
        const result = allResponses.results.find(
          (r) => r.fileName === vf.file.name
        );
        return {
          ...vf,
          callId: result?.callId || vf.callId,
          status: result ? ("done" as const) : vf.status,
          progress: result ? 100 : vf.progress,
        };
      });

      const transformedFiles = filesWithCallIds.map((fileWithCallId) => {
        const fileMetadataForTransform = getFileMetadata(fileWithCallId.id);
        const transformed = transformFilesForImportModal(
          [fileWithCallId],
          fileMetadataForTransform,
          agents,
          projects
        );
        return transformed[0];
      }) as ImportCallsModalFile[];

      if (!isModalOpenRef.current) {
        return { success: false, error: "Modal closed" };
      }

      return { success: true, importFiles: transformedFiles };
    } catch (error) {
      if (!isModalOpenRef.current) {
        return { success: false, error: "Modal closed" };
      }
      setUploadError(
        error instanceof Error
          ? error.message
          : "Upload failed. Please try again."
      );
      setSelectedFiles((prev) =>
        prev.map((f) =>
          validFiles.some((vf) => vf.id === f.id)
            ? { ...f, status: "failed" as const }
            : f
        )
      );
      return {
        success: false,
        error: error instanceof Error ? error.message : "Upload failed",
      };
    } finally {
      if (isModalOpenRef.current) {
        setUploading(false);
      }
    }
  }, []);

  return {
    uploading,
    uploadError,
    setUploadError,
    uploadFiles,
    setModalOpen,
  };
}

