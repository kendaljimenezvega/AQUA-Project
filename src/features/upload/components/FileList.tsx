import {
  Loader2,
  X,
  Hourglass,
  RefreshCw,
  Trash2,
  Pencil,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDuration, formatFileSize } from "@/lib/formatters";
import type { SelectedFile, FileStatus } from "../types";

interface FileListProps {
  selectedFiles: SelectedFile[];
  applyMetadataToAll: boolean;
  uploading: boolean;
  onEditMetadata: (fileId: string) => void;
  onRetryFile: (fileId: string) => void;
  onRemoveFile: (fileId: string) => void;
}

function getStatusText(status: FileStatus) {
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
}

export function FileList({
  selectedFiles,
  applyMetadataToAll,
  uploading,
  onEditMetadata,
  onRetryFile,
  onRemoveFile,
}: FileListProps) {
  if (selectedFiles.length === 0) {
    return null;
  }

  return (
    <>
      <div className="text-sm font-bold text-foreground">Files Selected:</div>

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
                        width: `${(selectedFile.progress / 100) * 48}px`,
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
                    onClick={() => onEditMetadata(selectedFile.id)}
                    className="size-6 relative overflow-hidden flex items-center justify-center hover:opacity-70"
                    disabled={uploading}
                    aria-label={`Edit metadata for ${selectedFile.file.name}`}
                  >
                    <Pencil className="size-6 text-slate-500" />
                  </button>
                )}
                {selectedFile.status === "failed" && (
                  <button
                    onClick={() => onRetryFile(selectedFile.id)}
                    className="size-6 relative overflow-hidden flex items-center justify-center hover:opacity-70"
                    aria-label="Retry upload"
                  >
                    <RefreshCw className="size-6 text-slate-500" />
                  </button>
                )}
                <button
                  onClick={() => onRemoveFile(selectedFile.id)}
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
    </>
  );
}

