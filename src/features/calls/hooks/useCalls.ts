import { useEffect, useCallback } from 'react'
import { useCallStore } from '@/store/useCallStore'
import { getCalls } from '@/api/calls'
import { handleApiError } from '@/api/client'

export function useCalls() {
  const {
    calls,
    filters,
    loading,
    error,
    setCalls,
    setLoading,
    setError,
  } = useCallStore()

  const fetchCalls = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getCalls(filters)
      // Handle both array response and paginated response
      const callsArray = Array.isArray(data) 
        ? data 
        : (typeof data === 'object' && data !== null && 'data' in data && Array.isArray(data.data))
          ? data.data
          : []
      setCalls(callsArray)
    } catch (err) {
      const apiError = handleApiError(err)
      setError(apiError.message)
      setCalls([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }, [filters, setCalls, setLoading, setError])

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

