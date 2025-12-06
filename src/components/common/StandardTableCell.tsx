import { TableCell } from "@/components/ui/table";
import { tableCellClasses } from "@/lib/table-utils";

interface StandardTableCellProps {
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
  responsive?: {
    hide?: "sm" | "md" | "lg" | "xl";
  };
  variant?: "default" | "medium";
}

export function StandardTableCell({
  children,
  className = "",
  onClick,
  responsive,
  variant = "default",
}: StandardTableCellProps) {
  const responsiveClass = responsive?.hide
    ? `hidden ${responsive.hide}:table-cell`
    : "";

  const textClass =
    variant === "medium" ? tableCellClasses.cellMedium : tableCellClasses.cell;

  return (
    <TableCell
      className={`${tableCellClasses.base} ${responsiveClass} ${className}`}
      onClick={onClick}
    >
      <div className={textClass}>{children}</div>
    </TableCell>
  );
}

