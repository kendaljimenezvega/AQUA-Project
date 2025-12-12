import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface DeleteConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void | Promise<void>;
  entityName: string;
  entityType: string;
  loading?: boolean;
}

/**
 * Reusable delete confirmation dialog component
 */
export function DeleteConfirmationDialog({
  open,
  onOpenChange,
  onConfirm,
  entityName,
  entityType,
  loading = false,
}: DeleteConfirmationDialogProps) {
  const handleConfirm = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (loading) {
      return; // Prevent multiple clicks
    }

    try {
      await onConfirm();
      // Dialog will be closed by the parent component after successful deletion
    } catch (error) {
      // Error handling is done in the parent component
      // Don't close dialog on error so user can see the error message
      console.error("Delete confirmation error:", error);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    // Prevent closing if loading (delete operation in progress)
    if (!newOpen && loading) {
      return; // Ignore close attempts during deletion
    }
    onOpenChange(newOpen);
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent
        onEscapeKeyDown={(e) => {
          // Prevent closing when loading
          if (loading) {
            e.preventDefault();
          }
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the{" "}
            {entityType} <strong>{entityName}</strong>.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={loading}
            type="button"
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {loading ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
