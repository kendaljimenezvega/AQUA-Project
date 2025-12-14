import type { CallFilters } from "./call";

/**
 * US32: Saved Filters
 * Represents a saved filter preset that can be applied to the Calls Library
 */
export interface SavedFilter {
  id: string; // UUID or timestamp-based ID
  name: string; // User-provided name
  filters: CallFilters; // Complete filter state
  createdAt: number; // Timestamp
  updatedAt: number; // Timestamp
}

/**
 * Maximum number of saved filters to prevent storage issues
 */
export const MAX_SAVED_FILTERS = 20;

/**
 * Storage key for saved filters in localStorage
 */
export const SAVED_FILTERS_STORAGE_KEY = "aqua_saved_filters_v1";








