import { useEffect, useCallback } from 'react'
import { useDashboardStore } from '@/store/useDashboardStore'
import { getCallSummary } from '@/api/callSummary'
import { handleApiError } from '@/api/client'

export function useDashboard() {
  const {
    callSummaries,
    loading,
    error,
    stats,
    setCallSummaries,
    setLoading,
    setError,
  } = useDashboardStore()

  const fetchCallSummaries = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getCallSummary()
      setCallSummaries(data)
    } catch (err) {
      const apiError = handleApiError(err)
      setError(apiError.message)
    } finally {
      setLoading(false)
    }
  }, [setCallSummaries, setLoading, setError])

  useEffect(() => {
    fetchCallSummaries()
  }, [fetchCallSummaries])

  return {
    callSummaries,
    stats,
    loading,
    error,
    refetch: fetchCallSummaries,
  }
}

