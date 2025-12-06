import { TableHead } from "@/components/ui/table";
import { tableCellClasses } from "@/lib/table-utils";

interface StandardTableHeaderProps {
  label: string;
  className?: string;
  minWidth?: string;
  responsive?: {
    hide?: "sm" | "md" | "lg" | "xl";
  };
  // Drag and drop props
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDragLeave?: () => void;
  onDrop?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
  isDragging?: boolean;
  isDraggedOver?: boolean;
}

export function StandardTableHeader({
  label,
  className = "",
  minWidth,
  responsive,
  draggable = false,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
  isDragging = false,
  isDraggedOver = false,
}: StandardTableHeaderProps) {
  const responsiveClass = responsive?.hide
    ? `hidden ${responsive.hide}:table-cell`
    : "";

  const minWidthClass = minWidth ? `min-w-[${minWidth}]` : "";

  const dragClasses = draggable
    ? `cursor-grab active:cursor-grabbing ${
        isDragging ? "opacity-50" : ""
      } ${isDraggedOver ? "bg-muted/70 border-l-2 border-l-primary" : ""}`
    : "";

  const dragProps = draggable
    ? {
        draggable: true,
        onDragStart,
        onDragOver,
        onDragLeave,
        onDrop,
        onDragEnd,
      }
    : {};

  return (
    <TableHead
      className={`${minWidthClass} ${tableCellClasses.header} ${responsiveClass} ${dragClasses} ${className}`}
      {...dragProps}
    >
      <div className={tableCellClasses.headerBold}>{label}</div>
    </TableHead>
  );
}

