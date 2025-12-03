import { useCallStore } from "@/store/useCallStore";

export function Pagination() {
  const { filters, meta, updateFilter } = useCallStore();

  const currentPage = filters.page || 1;
  const totalPages = meta?.totalPages || 1;

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      updateFilter("page", page);
    }
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      handlePageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      handlePageChange(currentPage + 1);
    }
  };

  // Don't show pagination if there's only one page or no meta
  if (!meta || totalPages <= 1) {
    return null;
  }

  // Generate page numbers to show (simplified - show current, prev, next, first, last)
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
    <div className="flex py-3 justify-center items-center gap-2 self-stretch bg-background">
      <div className="flex justify-center items-center gap-2">
        <button
          onClick={handlePrevious}
          disabled={currentPage === 1}
          className="flex h-10 px-4 pr-2.5 justify-center items-center gap-1 rounded-md hover:bg-accent cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg
            className="w-4 h-4"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10 4L6 8L10 12"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-foreground"
            />
          </svg>
          <div className="text-foreground font-inter text-sm font-medium leading-5 tracking-0">
            Previous
          </div>
        </button>

        {pageNumbers.map((page, idx) => {
          if (page === "ellipsis") {
            return (
              <div
                key={`ellipsis-${idx}`}
                className="flex w-9 h-9 p-0 justify-center items-center gap-0 rounded-md"
              >
                <svg
                  className="w-6 h-6 flex-shrink-0"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M16 12.25V11.75"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-foreground"
                  />
                  <path
                    d="M12 12.25V11.75"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-foreground"
                  />
                  <path
                    d="M8 12.25V11.75"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-foreground"
                  />
                </svg>
              </div>
            );
          }

          const isActive = page === currentPage;

          return (
            <button
              key={page}
              onClick={() => handlePageChange(page)}
              className={`flex w-10 h-10 justify-center items-center rounded-md hover:bg-accent cursor-pointer ${
                isActive ? "border border-border bg-card" : ""
              }`}
            >
              <div className="text-foreground font-inter text-sm font-medium leading-5 tracking-0">
                {page}
              </div>
            </button>
          );
        })}

        <button
          onClick={handleNext}
          disabled={currentPage === totalPages}
          className="flex h-10 px-4 pl-2.5 justify-center items-center gap-1 rounded-md hover:bg-accent cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="text-foreground font-inter text-sm font-medium leading-5 tracking-0">
            Next
          </div>
          <svg
            className="w-4 h-4"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M6 12L10 8L6 4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-foreground"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
