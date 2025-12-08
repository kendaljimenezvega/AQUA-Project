import { create } from "zustand";
import type { CallFilters } from "@/types";
import {
  safeLocalStorageGet,
  safeLocalStorageSet,
  safeLocalStorageRemove,
  checkLocalStorage,
} from "@/lib/browser-compatibility";
import {
  SavedFilter,
  MAX_SAVED_FILTERS,
  SAVED_FILTERS_STORAGE_KEY,
} from "@/types/saved-filters";

interface SavedFiltersState {
  savedFilters: SavedFilter[];
  error: string | null;

  // Actions
  loadSavedFilters: () => void;
  saveFilter: (name: string, filters: CallFilters) => string | null; // Returns filter ID or null on error
  deleteFilter: (id: string) => boolean;
  renameFilter: (id: string, newName: string) => boolean;
  getFilter: (id: string) => SavedFilter | undefined;
  clearError: () => void;
}

/**
 * Generate a unique ID for a saved filter
 */
function generateFilterId(): string {
  return `filter_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Validate that a CallFilters object is valid and contains no PII
 * PII check: Ensure no transactionId, callId, or other potentially identifying fields
 */
function validateFilter(filters: CallFilters): boolean {
  // Basic structure validation
  if (!filters || typeof filters !== "object") {
    return false;
  }

  // Check for potentially identifying information that shouldn't be saved
  // transactionId and callId could contain PII, so we exclude them
  // These are search filters, not saved filter presets
  if (filters.transactionId || filters.callId) {
    return false;
  }

  // Validate filter values are of correct types
  if (filters.companyId !== undefined && typeof filters.companyId !== "number") {
    return false;
  }
  if (filters.projectId !== undefined && typeof filters.projectId !== "number") {
    return false;
  }
  if (filters.agentId !== undefined && typeof filters.agentId !== "string") {
    return false;
  }
  if (filters.date_from !== undefined && typeof filters.date_from !== "string") {
    return false;
  }
  if (filters.date_to !== undefined && typeof filters.date_to !== "string") {
    return false;
  }
  if (filters.flagged !== undefined && !Array.isArray(filters.flagged)) {
    return false;
  }
  if (filters.page !== undefined && typeof filters.page !== "number") {
    return false;
  }
  if (filters.page_size !== undefined && typeof filters.page_size !== "number") {
    return false;
  }

  return true;
}

/**
 * Sanitize filters before saving - remove PII and ensure only safe filter values
 */
function sanitizeFilters(filters: CallFilters): CallFilters {
  const sanitized: CallFilters = { ...filters };

  // Remove potentially identifying fields
  delete sanitized.transactionId;
  delete sanitized.callId;

  // Ensure page is reset to 1 when saving (user will start from page 1 when applying)
  sanitized.page = 1;

  return sanitized;
}

/**
 * Load saved filters from localStorage
 */
function loadFromStorage(): SavedFilter[] {
  if (!checkLocalStorage()) {
    return [];
  }

  try {
    const stored = safeLocalStorageGet(SAVED_FILTERS_STORAGE_KEY);
    if (!stored) {
      return [];
    }

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      console.warn("Saved filters data is not an array, resetting");
      return [];
    }

    // Validate each saved filter
    const validFilters: SavedFilter[] = [];
    for (const filter of parsed) {
      if (
        filter &&
        typeof filter === "object" &&
        typeof filter.id === "string" &&
        typeof filter.name === "string" &&
        typeof filter.createdAt === "number" &&
        typeof filter.updatedAt === "number" &&
        validateFilter(filter.filters)
      ) {
        validFilters.push(filter as SavedFilter);
      } else {
        console.warn("Invalid saved filter found, skipping:", filter);
      }
    }

    return validFilters;
  } catch (error) {
    console.error("Error loading saved filters from localStorage:", error);
    // Clear corrupted data
    safeLocalStorageRemove(SAVED_FILTERS_STORAGE_KEY);
    return [];
  }
}

/**
 * Save filters to localStorage
 */
function saveToStorage(filters: SavedFilter[]): boolean {
  if (!checkLocalStorage()) {
    return false;
  }

  try {
    const json = JSON.stringify(filters);
    return safeLocalStorageSet(SAVED_FILTERS_STORAGE_KEY, json);
  } catch (error) {
    // Handle quota exceeded error
    if (error instanceof DOMException && error.name === "QuotaExceededError") {
      console.error("localStorage quota exceeded");
      return false;
    }
    console.error("Error saving filters to localStorage:", error);
    return false;
  }
}

export const useSavedFiltersStore = create<SavedFiltersState>((set, get) => ({
  savedFilters: [],
  error: null,

  loadSavedFilters: () => {
    const filters = loadFromStorage();
    set({ savedFilters: filters, error: null });
  },

  saveFilter: (name: string, filters: CallFilters) => {
    // Validate input
    if (!name || name.trim().length === 0) {
      set({ error: "Filter name cannot be empty" });
      return null;
    }

    if (!validateFilter(filters)) {
      set({ error: "Invalid filter configuration" });
      return null;
    }

    const state = get();

    // Check max limit
    if (state.savedFilters.length >= MAX_SAVED_FILTERS) {
      set({ error: `Maximum of ${MAX_SAVED_FILTERS} saved filters allowed` });
      return null;
    }

    // Check for duplicate name
    const duplicate = state.savedFilters.find((f) => f.name.trim() === name.trim());
    if (duplicate) {
      set({ error: "A filter with this name already exists" });
      return null;
    }

    // Sanitize filters before saving
    const sanitized = sanitizeFilters(filters);

    // Create new saved filter
    const now = Date.now();
    const newFilter: SavedFilter = {
      id: generateFilterId(),
      name: name.trim(),
      filters: sanitized,
      createdAt: now,
      updatedAt: now,
    };

    // Add to state and save
    const updatedFilters = [...state.savedFilters, newFilter];
    if (saveToStorage(updatedFilters)) {
      set({ savedFilters: updatedFilters, error: null });
      return newFilter.id;
    } else {
      set({ error: "Failed to save filter. Storage may be full." });
      return null;
    }
  },

  deleteFilter: (id: string) => {
    const state = get();
    const updatedFilters = state.savedFilters.filter((f) => f.id !== id);

    if (updatedFilters.length === state.savedFilters.length) {
      // Filter not found
      set({ error: "Filter not found" });
      return false;
    }

    if (saveToStorage(updatedFilters)) {
      set({ savedFilters: updatedFilters, error: null });
      return true;
    } else {
      set({ error: "Failed to delete filter" });
      return false;
    }
  },

  renameFilter: (id: string, newName: string) => {
    if (!newName || newName.trim().length === 0) {
      set({ error: "Filter name cannot be empty" });
      return false;
    }

    const state = get();
    const filter = state.savedFilters.find((f) => f.id === id);

    if (!filter) {
      set({ error: "Filter not found" });
      return false;
    }

    // Check for duplicate name (excluding current filter)
    const duplicate = state.savedFilters.find(
      (f) => f.id !== id && f.name.trim() === newName.trim()
    );
    if (duplicate) {
      set({ error: "A filter with this name already exists" });
      return false;
    }

    const updatedFilters = state.savedFilters.map((f) =>
      f.id === id ? { ...f, name: newName.trim(), updatedAt: Date.now() } : f
    );

    if (saveToStorage(updatedFilters)) {
      set({ savedFilters: updatedFilters, error: null });
      return true;
    } else {
      set({ error: "Failed to rename filter" });
      return false;
    }
  },

  getFilter: (id: string) => {
    return get().savedFilters.find((f) => f.id === id);
  },

  clearError: () => {
    set({ error: null });
  },
}));

// Load saved filters on store initialization
if (typeof window !== "undefined") {
  useSavedFiltersStore.getState().loadSavedFilters();
}

