import { TableHead } from "@/components/ui/table";
import { getSortIcon, getAriaSort, type SortDirection } from "@/lib/table-utils";
import { tableCellClasses } from "@/lib/table-utils";

interface SortableTableHeaderProps {
  column: string;
  label: string;
  sortBy: string | null;
  sortOrder: SortDirection;
  onSort: (column: string) => void;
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

export function SortableTableHeader({
  column,
  label,
  sortBy,
  sortOrder,
  onSort,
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
}: SortableTableHeaderProps) {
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
      role="button"
      tabIndex={0}
      aria-label={`Sort by ${label}`}
      aria-sort={getAriaSort(sortBy, sortOrder, column)}
      onClick={() => onSort(column)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSort(column);
        }
      }}
      className={`${minWidthClass} ${tableCellClasses.header} hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${responsiveClass} ${dragClasses} ${className}`}
      {...dragProps}
    >
      <div className="flex items-center gap-1 text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
        {label}
        {getSortIcon(sortBy, sortOrder, column)}
      </div>
    </TableHead>
  );
}

