/**
 * useUserProfile Hook
 * Fetches and manages current user profile state (FR6)
 */

import { useState, useEffect } from 'react'
import { getCurrentUserProfile } from '@/api/profile'
import type { UserProfile } from '@/types/user'
import { handleApiError } from '@/api/client'

interface UseUserProfileResult {
  profile: UserProfile | null
  loading: boolean
  error: string | null
  isAvailable: boolean
}

/**
 * Hook to fetch current user profile
 * Handles loading, error states, and endpoint availability
 * @returns {UseUserProfileResult} Profile data, loading state, error message, and availability flag
 */
export function useUserProfile(): UseUserProfileResult {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [isAvailable, setIsAvailable] = useState<boolean>(true)

  useEffect(() => {
    let cancelled = false

    async function fetchProfile() {
      setLoading(true)
      setError(null)

      try {
        const data = await getCurrentUserProfile()
        if (!cancelled) {
          setProfile(data)
          setIsAvailable(true)
        }
      } catch (err) {
        if (cancelled) return

        const apiError = handleApiError(err)
        const statusCode = (err as { response?: { status?: number } })?.response?.status

        // Handle 404/501 - endpoint not available
        if (statusCode === 404 || statusCode === 501) {
          setIsAvailable(false)
          setError(null) // Don't show error, just hide component
        } else {
          setIsAvailable(true)
          setError(apiError.message || 'Failed to load profile')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchProfile()

    return () => {
      cancelled = true
    }
  }, [])

  return { profile, loading, error, isAvailable }
}

