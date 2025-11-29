import { useState, useEffect } from 'react'
import { useCallStore } from '@/store/useCallStore'
import { getCallById } from '@/api/calls'
import { handleApiError } from '@/api/client'
import type { Call } from '@/types'

export function useCallDetail(id: string) {
  const { setSelectedCall } = useCallStore()
  const [call, setCall] = useState<Call | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCall = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await getCallById(id)
        setCall(data)
        setSelectedCall(data)
      } catch (err) {
        const apiError = handleApiError(err)
        setError(apiError.message)
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchCall()
    }
  }, [id, setSelectedCall])

  return { call, loading, error }
}

