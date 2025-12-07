import { useState, useEffect, useCallback } from 'react'
import { getAgents } from '@/api/agents'
import { handleApiError } from '@/api/client'
import type { Agent } from '@/types'

interface UseAgentsFilters {
  companyId?: string;
}

export function useAgents(filters?: UseAgentsFilters) {
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAgents = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getAgents(filters)
      setAgents(data)
    } catch (err) {
      const apiError = handleApiError(err)
      setError(apiError.message)
    } finally {
      setLoading(false)
    }
  }, [filters?.companyId]) // Only depend on companyId to avoid unnecessary refetches

  useEffect(() => {
    fetchAgents()
  }, [fetchAgents])

  return { agents, loading, error, refetch: fetchAgents }
}

