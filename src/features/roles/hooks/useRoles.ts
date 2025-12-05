import { useState, useEffect } from 'react'
import { getRoles } from '@/api/roles'
import { handleApiError } from '@/api/client'
import type { Role } from '@/types'

/**
 * Hook to fetch and manage roles state
 */
export function useRoles() {
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchRoles = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await getRoles()
        // Filter to show only required roles per FR7:
        // QC (Quality Control Analyst - id "6"),
        // CSA (Customer Support Agent - id "5"),
        // Supervisor (Customer Support Supervisor - id "4"),
        // Viewer (Client side Stakeholder - id "3"),
        // Tenant Admin (Entity Administrator - id "1")
        const requiredRoleIds = ['1', '3', '4', '5', '6']
        const filteredRoles = response.data.filter((role) =>
          requiredRoleIds.includes(role.id)
        )
        setRoles(filteredRoles)
      } catch (err) {
        const apiError = handleApiError(err)
        setError(apiError.message)
      } finally {
        setLoading(false)
      }
    }

    fetchRoles()
  }, [])

  return { roles, loading, error }
}

