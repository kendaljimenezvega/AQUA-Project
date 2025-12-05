/**
 * User Profile API
 * Functions for fetching current user profile (FR6)
 */

import { apiClient } from './client'
import { endpoints } from './endpoints'
import type { UserProfile } from '@/types/user'

/**
 * BFF response wrapper for profile endpoint
 */
interface UserProfileResponse {
  data: UserProfile
}

/**
 * Get current user profile
 * Calls BFF endpoint /api/v1/profile
 * Headers (x-user-id, x-role-id) are automatically added by API client interceptor
 * @returns UserProfile object
 * @throws ApiError if request fails or endpoint returns error
 */
export async function getCurrentUserProfile(): Promise<UserProfile> {
  const response = await apiClient.get<UserProfileResponse>(endpoints.profile())
  return response.data.data
}

