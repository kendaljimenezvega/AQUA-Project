import { create } from 'zustand'
import type { CallSummary } from '@/types'

interface DashboardState {
  callSummaries: CallSummary[]
  loading: boolean
  error: string | null
  stats: {
    totalCalls: number
    flaggedCalls: number
    averageScore: number
  }
  
  // Actions
  setCallSummaries: (summaries: CallSummary[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  calculateStats: () => void
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  callSummaries: [],
  loading: false,
  error: null,
  stats: {
    totalCalls: 0,
    flaggedCalls: 0,
    averageScore: 0,
  },
  
  setCallSummaries: (summaries) => {
    set({ callSummaries: summaries })
    get().calculateStats()
  },
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  calculateStats: () => {
    const { callSummaries } = get()
    const totalCalls = callSummaries.length
    const flaggedCalls = callSummaries.filter((s) => s.Flagged).length
    const averageScore =
      totalCalls > 0
        ? callSummaries.reduce((sum, s) => sum + s.scoreCard, 0) / totalCalls
        : 0
    
    set({
      stats: {
        totalCalls,
        flaggedCalls,
        averageScore: Math.round(averageScore * 100) / 100,
      },
    })
  },
}))

