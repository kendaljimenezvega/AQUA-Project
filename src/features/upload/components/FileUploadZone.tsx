import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadZoneProps {
  isDragging: boolean;
  uploading: boolean;
  onDragEnter: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onClick: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

export function FileUploadZone({
  isDragging,
  uploading,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  onClick,
  onKeyDown,
}: FileUploadZoneProps) {
  return (
    <div
      className={cn(
        "border-2 border-dashed rounded-lg p-12 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors min-h-[160px]",
        isDragging
          ? "border-primary bg-primary/5"
          : "border-border hover:border-primary/50 bg-background",
        uploading && "opacity-50 cursor-not-allowed"
      )}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={uploading ? undefined : onClick}
      onKeyDown={onKeyDown}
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
  );
}

