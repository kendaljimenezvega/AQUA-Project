import { useEffect, useState, useCallback } from 'react'
import { getCallSummary, type CallSummaryFilters } from '@/api/callSummary'
import { handleApiError } from '@/api/client'
import type { CallSummary } from '@/types'

export function useCallSummary(filters?: CallSummaryFilters) {
  const [calls, setCalls] = useState<CallSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCalls = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getCallSummary(filters)
      const callsArray = Array.isArray(data) ? data : []
      setCalls(callsArray)
    } catch (err) {
      const apiError = handleApiError(err)
      setError(apiError.message)
      setCalls([])
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchCalls()
  }, [fetchCalls])

  return {
    calls,
    loading,
    error,
    refetch: fetchCalls,
  }
}





