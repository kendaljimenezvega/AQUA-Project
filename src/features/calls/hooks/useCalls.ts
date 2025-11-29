import { useEffect } from 'react'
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

  const fetchCalls = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getCalls(filters)
      setCalls(data)
    } catch (err) {
      const apiError = handleApiError(err)
      setError(apiError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCalls()
  }, [filters])

  return {
    calls,
    loading,
    error,
    refetch: fetchCalls,
  }
}

