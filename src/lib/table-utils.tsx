import React from "react";
import { ChevronUp, ChevronDown } from "lucide-react";

export type SortDirection = "asc" | "desc" | null;

export interface SortState {
  sortBy: string | null;
  sortOrder: SortDirection;
}

/**
 * Toggle sort direction: asc -> desc -> null -> asc
 */
export function toggleSort(
  currentSortBy: string | null,
  currentSortOrder: SortDirection,
  column: string
): SortState {
  if (currentSortBy === column) {
    // Toggle order: asc -> desc -> none -> asc
    if (currentSortOrder === "asc") {
      return { sortBy: column, sortOrder: "desc" };
    } else if (currentSortOrder === "desc") {
      // Remove sort
      return { sortBy: null, sortOrder: null };
    } else {
      return { sortBy: column, sortOrder: "asc" };
    }
  } else {
    // New column, start with asc
    return { sortBy: column, sortOrder: "asc" };
  }
}

/**
 * Get sort icon for a column
 */
export function getSortIcon(
  sortBy: string | null,
  sortOrder: SortDirection,
  column: string
): React.ReactNode {
  if (sortBy !== column) {
    return null;
  }
  if (sortOrder === "asc") {
    return <ChevronUp className="w-4 h-4" />;
  }
  if (sortOrder === "desc") {
    return <ChevronDown className="w-4 h-4" />;
  }
  return null;
}

/**
 * Get aria-sort value for accessibility
 */
export function getAriaSort(
  sortBy: string | null,
  sortOrder: SortDirection,
  column: string
): "ascending" | "descending" | "none" {
  if (sortBy !== column) {
    return "none";
  }
  if (sortOrder === "asc") {
    return "ascending";
  }
  if (sortOrder === "desc") {
    return "descending";
  }
  return "none";
}

/**
 * Sort array of items by a key
 */
export function sortItems<T>(
  items: T[],
  sortBy: string | null,
  sortOrder: SortDirection,
  getValue: (item: T, key: string) => string | number
): T[] {
  if (!sortBy || !sortOrder) {
    return items;
  }

  return [...items].sort((a, b) => {
    const aValue = getValue(a, sortBy);
    const bValue = getValue(b, sortBy);

    if (aValue < bValue) {
      return sortOrder === "asc" ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortOrder === "asc" ? 1 : -1;
    }
    return 0;
  });
}

/**
 * Standard table cell styling classes
 */
export const tableCellClasses = {
  base: "py-2 px-2 sm:px-3",
  header: "py-2 px-2 sm:px-3",
  headerBold: "text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap",
  cell: "text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap",
  cellMedium: "text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap font-medium",
};

/**
 * Standard table row styling classes
 * Matches call library table styling exactly
 */
export const tableRowClasses = {
  header: "hover:bg-transparent border-b border-border",
  row: (index: number, total: number) =>
    `hover:bg-transparent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
      index < total - 1 ? "border-b border-border" : ""
    }`,
};

