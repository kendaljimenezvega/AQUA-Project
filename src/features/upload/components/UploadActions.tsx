import { Button } from "@/components/ui/button";

interface UploadActionsProps {
  uploading: boolean;
  canUpload: boolean;
  onCancel: () => void;
  onUpload: () => void;
}

export function UploadActions({
  uploading,
  canUpload,
  onCancel,
  onUpload,
}: UploadActionsProps) {
  return (
    <div className="px-6 py-4 border-t flex justify-end gap-2 flex-shrink-0">
      <Button
        variant="outline"
        onClick={onCancel}
        disabled={uploading}
        className="px-4 py-2"
      >
        Cancel
      </Button>
      <Button
        onClick={onUpload}
        disabled={!canUpload}
        className="px-4 py-2"
      >
        Upload
      </Button>
    </div>
  );
}

