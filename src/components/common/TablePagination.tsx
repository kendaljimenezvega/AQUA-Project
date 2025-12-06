import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function TablePagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
}: TablePaginationProps) {
  const handlePrevious = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  // Don't show pagination if there's only one page
  if (totalPages <= 1) {
    return null;
  }

  // Generate page numbers to show
  const getPageNumbers = () => {
    const pages: (number | "ellipsis")[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      // Show all pages
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show first, ellipsis, current-1, current, current+1, ellipsis, last
      pages.push(1);
      if (currentPage > 3) {
        pages.push("ellipsis");
      }
      for (
        let i = Math.max(2, currentPage - 1);
        i <= Math.min(totalPages - 1, currentPage + 1);
        i++
      ) {
        pages.push(i);
      }
      if (currentPage < totalPages - 2) {
        pages.push("ellipsis");
      }
      pages.push(totalPages);
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div
      className={`flex py-3 justify-center items-center gap-2 self-stretch bg-background ${
        className || ""
      }`}
    >
      <div className="flex justify-center items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-1 h-10 px-4 rounded-md"
          onClick={handlePrevious}
          disabled={currentPage === 1}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="text-foreground font-inter text-sm font-medium leading-5 tracking-0">
            Previous
          </span>
        </Button>

        {pageNumbers.map((page, idx) => {
          if (page === "ellipsis") {
            return (
              <div
                key={`ellipsis-${idx}`}
                className="flex w-9 h-9 p-0 justify-center items-center gap-0 rounded-md"
              >
                <MoreHorizontal className="h-6 w-6 text-foreground" />
              </div>
            );
          }

          const isActive = page === currentPage;

          return (
            <Button
              key={page}
              variant="ghost"
              size="sm"
              className={`w-10 h-10 rounded-md flex justify-center items-center ${
                isActive ? "bg-background border border-border" : "hover:bg-accent"
              }`}
              onClick={() => onPageChange(page)}
            >
              <span className="text-foreground font-inter text-sm font-medium leading-5 tracking-0">
                {page}
              </span>
            </Button>
          );
        })}

        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-1 h-10 px-4 rounded-md"
          onClick={handleNext}
          disabled={currentPage >= totalPages}
        >
          <span className="text-foreground font-inter text-sm font-medium leading-5 tracking-0">
            Next
          </span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

