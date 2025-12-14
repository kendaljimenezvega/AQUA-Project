import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle } from "lucide-react";
import { ImportCallsModal } from "./ImportCallsModal";
import { FileUploadZone } from "./FileUploadZone";
import { FileList } from "./FileList";
import { MetadataSection } from "./MetadataSection";
import { UploadActions } from "./UploadActions";
import { useFileUpload } from "../hooks/useFileUpload";
import { useUploadMetadata } from "../hooks/useUploadMetadata";
import { useUploadProgress } from "../hooks/useUploadProgress";
import { transformFilesForImportModal } from "../utils/file-transform";
import { validateFiles } from "@/lib/validators";
import type { UploadModalProps, MetadataValues } from "../types";

export function UploadModal({
  open,
  onOpenChange,
  onUpload,
}: UploadModalProps) {
  const fileUpload = useFileUpload();
  const metadata = useUploadMetadata(open);
  const uploadProgress = useUploadProgress();

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importFiles, setImportFiles] = useState<any[]>([]);

  // Sync modal open state
  useEffect(() => {
    fileUpload.setModalOpen(open);
    uploadProgress.setModalOpen(open);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep refs in sync
  useEffect(() => {
    if (!open) {
      setImportFiles([]);
      setIsImportModalOpen(false);
    }
  }, [open]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileUpload.handleFileClick();
    }
  };

  const handleUpload = async () => {
    const validFiles = fileUpload.selectedFiles.filter(
      (sf) => sf.validation.valid && sf.status !== "failed"
    );

    if (validFiles.length === 0) {
      uploadProgress.setUploadError("Please select at least one valid file to upload.");
      return;
    }

    const batchValidation = validateFiles(validFiles.map((sf) => sf.file));
    if (!batchValidation.valid) {
      uploadProgress.setUploadError(batchValidation.error || "Validation failed");
      return;
    }

    const hasCompleteMetadata = validFiles.every((vf) => {
      const meta = metadata.getFileMetadata(vf.id);
      return meta.agentId && meta.companyId && meta.projectId;
    });

    if (!hasCompleteMetadata) {
      uploadProgress.setUploadError(
        "Please select Company, Project, and Agent metadata for all files."
      );
      return;
    }

    const result = await uploadProgress.uploadFiles(
      validFiles,
      metadata.getFileMetadata,
      metadata.applyMetadataToAll,
      metadata.agents,
      metadata.projects,
      fileUpload.setSelectedFiles
    );

    if (result.success && result.importFiles) {
      // Call onUpload callback if provided (for backward compatibility)
      if (onUpload) {
        const firstMetadata = metadata.getFileMetadata(validFiles[0].id);
        await onUpload(
          validFiles.map((vf) => vf.file),
          firstMetadata
        );
      }

      setImportFiles(result.importFiles);
      setIsImportModalOpen(true);
    }
  };

  const validFiles = fileUpload.selectedFiles.filter(
    (sf) => sf.validation.valid && sf.status !== "failed"
  );

  const hasCompleteMetadata = validFiles.every((vf) => {
    const meta = metadata.getFileMetadata(vf.id);
    return meta.agentId && meta.companyId && meta.projectId;
  });

  const canUpload =
    validFiles.length > 0 &&
    !uploadProgress.uploading &&
    hasCompleteMetadata;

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
            {uploadProgress.uploading && (
              <span>
                Uploading {validFiles.length} file
                {validFiles.length !== 1 ? "s" : ""}
              </span>
            )}
            {fileUpload.selectedFiles.some((f) => f.status === "done") && (
              <span>
                {fileUpload.selectedFiles.filter((f) => f.status === "done")
                  .length}{" "}
                file
                {fileUpload.selectedFiles.filter((f) => f.status === "done")
                  .length !== 1
                  ? "s"
                  : ""}{" "}
                uploaded successfully
              </span>
            )}
            {fileUpload.selectedFiles.some((f) => f.status === "failed") && (
              <span>
                {fileUpload.selectedFiles.filter((f) => f.status === "failed")
                  .length}{" "}
                file
                {fileUpload.selectedFiles.filter((f) => f.status === "failed")
                  .length !== 1
                  ? "s"
                  : ""}{" "}
                failed to upload
              </span>
            )}
          </div>

          {/* Upload Area */}
          <FileUploadZone
            isDragging={fileUpload.isDragging}
            uploading={uploadProgress.uploading}
            onDragEnter={fileUpload.handleDragEnter}
            onDragOver={fileUpload.handleDragOver}
            onDragLeave={fileUpload.handleDragLeave}
            onDrop={fileUpload.handleDrop}
            onClick={fileUpload.handleFileClick}
            onKeyDown={handleKeyDown}
          />

          {/* Hidden file input */}
          <input
            ref={fileUpload.fileInputRef}
            type="file"
            accept=".mp3,audio/mpeg"
            multiple
            onChange={fileUpload.handleFileInputChange}
            className="hidden"
            disabled={uploadProgress.uploading}
            aria-label="File input"
          />

          {/* File List */}
          {fileUpload.selectedFiles.length > 0 && (
            <>
              <FileList
                selectedFiles={fileUpload.selectedFiles}
                applyMetadataToAll={metadata.applyMetadataToAll}
                uploading={uploadProgress.uploading}
                onEditMetadata={metadata.setEditingFileId}
                onRetryFile={fileUpload.handleRetryFile}
                onRemoveFile={(id) => {
                  fileUpload.handleRemoveFile(id);
                  const newFileMetadata = { ...metadata.fileMetadata };
                  delete newFileMetadata[id];
                  metadata.setFileMetadata(newFileMetadata);
                }}
              />

              {/* Metadata Section */}
              <MetadataSection
                applyMetadataToAll={metadata.applyMetadataToAll}
                onApplyMetadataToAllChange={metadata.setApplyMetadataToAll}
                globalMetadata={metadata.globalMetadata}
                onGlobalMetadataChange={metadata.setGlobalMetadata}
                agents={metadata.agents}
                companies={metadata.companies}
                projects={metadata.projects}
                loadingMetadata={metadata.loadingMetadata}
              />
            </>
          )}

          {/* Upload Error */}
          {uploadProgress.uploadError && (
            <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <AlertCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
              <p className="text-sm text-destructive">
                {uploadProgress.uploadError}
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <UploadActions
          uploading={uploadProgress.uploading}
          canUpload={canUpload}
          onCancel={() => onOpenChange(false)}
          onUpload={handleUpload}
        />
      </DialogContent>

      {/* Import Calls Modal */}
      <ImportCallsModal
        open={isImportModalOpen}
        onOpenChange={setIsImportModalOpen}
        files={importFiles}
        onImportComplete={() => {
          setIsImportModalOpen(false);
          onOpenChange(false);
        }}
      />

      {/* Individual File Metadata Editor Modal */}
      {metadata.editingFileId && (
        <Dialog
          open={!!metadata.editingFileId}
          onOpenChange={(open) => !open && metadata.setEditingFileId(null)}
        >
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit File Metadata</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {(() => {
                const file = fileUpload.selectedFiles.find(
                  (f) => f.id === metadata.editingFileId
                );
                const currentMetadata =
                  metadata.fileMetadata[metadata.editingFileId] || {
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
                            metadata.handleSaveFileMetadata(
                              metadata.editingFileId!,
                              {
                              ...currentMetadata,
                              companyId: value,
                          }
                            )
                          }
                          disabled={metadata.loadingMetadata}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Company..." />
                          </SelectTrigger>
                          <SelectContent>
                            {metadata.companies.map((company) => (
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
                            metadata.handleSaveFileMetadata(
                              metadata.editingFileId!,
                              {
                              ...currentMetadata,
                              projectId: value,
                          }
                            )
                          }
                          disabled={metadata.loadingMetadata}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Project..." />
                          </SelectTrigger>
                          <SelectContent>
                            {metadata.projects.map((project) => (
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
                            metadata.handleSaveFileMetadata(
                              metadata.editingFileId!,
                              {
                              ...currentMetadata,
                              agentId: value,
                          }
                            )
                          }
                          disabled={metadata.loadingMetadata}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Agent..." />
                          </SelectTrigger>
                          <SelectContent>
                            {metadata.agents.map((agent) => (
                              <SelectItem key={agent.id} value={agent.id}>
                                {agent.firstname} {agent.lastname}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                      <button
                        onClick={() => metadata.setEditingFileId(null)}
                        className="px-4 py-2 text-sm font-medium rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground"
                      >
                        Close
                      </button>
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
