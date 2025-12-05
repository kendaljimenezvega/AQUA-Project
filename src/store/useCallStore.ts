import { create } from "zustand";
import type { Call, CallFilters } from "@/types";

interface PaginationMeta {
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

interface CallState {
  calls: Call[];
  selectedCall: Call | null;
  filters: CallFilters;
  meta: PaginationMeta | null;
  loading: boolean;
  error: string | null;
  qcChangeTimestamp: number | null; // Track when QC changes occur to invalidate cache

  // Actions
  setCalls: (calls: Call[]) => void;
  setSelectedCall: (call: Call | null) => void;
  setFilters: (filters: CallFilters) => void;
  setMeta: (meta: PaginationMeta | null) => void;
  updateFilter: <K extends keyof CallFilters>(
    key: K,
    value: CallFilters[K]
  ) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  resetFilters: () => void;
  invalidateCache: () => void; // Mark cache as invalid after QC changes
}

const initialFilters: CallFilters = {
  page: 1,
  page_size: 20, // Match BFF default pageSize
};

export const useCallStore = create<CallState>((set) => ({
  calls: [],
  selectedCall: null,
  filters: initialFilters,
  meta: null,
  loading: false,
  error: null,
  qcChangeTimestamp: null,

  setCalls: (calls) => set({ calls }),
  setSelectedCall: (call) => set({ selectedCall: call }),
  setFilters: (filters) => set({ filters }),
  setMeta: (meta) => set({ meta }),
  updateFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  resetFilters: () => set({ filters: initialFilters }),
  invalidateCache: () => set({ qcChangeTimestamp: Date.now() }),
}));
