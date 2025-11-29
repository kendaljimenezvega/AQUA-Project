import { useState, useEffect } from 'react'
import { getTeams } from '@/api/teams'
import { handleApiError } from '@/api/client'
import type { Team } from '@/types'

export function useTeams() {
  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchTeams = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await getTeams()
        setTeams(data)
      } catch (err) {
        const apiError = handleApiError(err)
        setError(apiError.message)
      } finally {
        setLoading(false)
      }
    }

    fetchTeams()
  }, [])

  return { teams, loading, error }
}

