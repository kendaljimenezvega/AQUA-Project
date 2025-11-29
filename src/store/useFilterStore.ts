import { create } from 'zustand'

interface FilterState {
  companyId: number | undefined
  projectId: number | undefined
  agentName: string | undefined
  dateFrom: string | undefined
  dateTo: string | undefined
  
  // Actions
  setCompanyId: (id: number | undefined) => void
  setProjectId: (id: number | undefined) => void
  setAgentName: (name: string | undefined) => void
  setDateRange: (from: string | undefined, to: string | undefined) => void
  resetFilters: () => void
}

export const useFilterStore = create<FilterState>((set) => ({
  companyId: undefined,
  projectId: undefined,
  agentName: undefined,
  dateFrom: undefined,
  dateTo: undefined,
  
  setCompanyId: (id) => set({ companyId: id }),
  setProjectId: (id) => set({ projectId: id }),
  setAgentName: (name) => set({ agentName: name }),
  setDateRange: (from, to) => set({ dateFrom: from, dateTo: to }),
  resetFilters: () =>
    set({
      companyId: undefined,
      projectId: undefined,
      agentName: undefined,
      dateFrom: undefined,
      dateTo: undefined,
    }),
}))

