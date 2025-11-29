import { create } from 'zustand'
import type { Call, CallFilters } from '@/types'

interface CallState {
  calls: Call[]
  selectedCall: Call | null
  filters: CallFilters
  loading: boolean
  error: string | null
  
  // Actions
  setCalls: (calls: Call[]) => void
  setSelectedCall: (call: Call | null) => void
  setFilters: (filters: CallFilters) => void
  updateFilter: (key: keyof CallFilters, value: string | number | undefined) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  resetFilters: () => void
}

const initialFilters: CallFilters = {
  page: 1,
  page_size: 10,
}

export const useCallStore = create<CallState>((set) => ({
  calls: [],
  selectedCall: null,
  filters: initialFilters,
  loading: false,
  error: null,
  
  setCalls: (calls) => set({ calls }),
  setSelectedCall: (call) => set({ selectedCall: call }),
  setFilters: (filters) => set({ filters }),
  updateFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  resetFilters: () => set({ filters: initialFilters }),
}))

