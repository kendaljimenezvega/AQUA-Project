import { useState, useEffect, useCallback } from 'react'
import { getProjects } from '@/api/projects'
import { handleApiError } from '@/api/client'
import type { Project } from '@/types'

export function useProjects(companyId?: string) {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchProjects = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getProjects()
      // Filter by companyId if provided
      const filtered = companyId 
        ? data.filter(p => p.companyId === companyId)
        : data
      setProjects(filtered)
    } catch (err) {
      const apiError = handleApiError(err)
      setError(apiError.message)
    } finally {
      setLoading(false)
    }
  }, [companyId])

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  return { projects, loading, error, refetch: fetchProjects }
}

