import { useState, useEffect, useCallback } from 'react'
import { getStatistics } from '@/api/statistics'
import { handleApiError } from '@/api/client'
import type { StatisticsResponse, StatisticsFilters } from '@/types/statistics'

export function useStatistics(filters?: StatisticsFilters) {
  const [statistics, setStatistics] = useState<StatisticsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStatistics = useCallback(async () => {
    setLoading(true)
    setError(null)
    setStatistics(null)

    try {
      const data = await getStatistics(filters)
      setStatistics(data)
    } catch (err) {
      const apiError = handleApiError(err)
      setError(apiError.message || 'Failed to load statistics')
      setStatistics(null)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchStatistics()
  }, [fetchStatistics])

  return {
    statistics,
    loading,
    error,
    refetch: fetchStatistics,
  }
}

