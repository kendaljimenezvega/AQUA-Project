import { useState, useEffect } from 'react'
import { getCompanies } from '@/api/companies'
import { handleApiError } from '@/api/client'
import type { Company } from '@/types'

export function useCompanies() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCompanies = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getCompanies()
      setCompanies(data)
    } catch (err) {
      const apiError = handleApiError(err)
      setError(apiError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCompanies()
  }, [])

  return { companies, loading, error, refetch: fetchCompanies }
}

