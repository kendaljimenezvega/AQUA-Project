import { apiClient } from './client'
import { endpoints } from './endpoints'
import type { Profile, ProfilesResponse } from '@/types'

/**
 * Get all profiles
 */
export async function getProfiles(): Promise<ProfilesResponse> {
  const response = await apiClient.get<ProfilesResponse>(endpoints.profiles())
  return response.data
}

/**
 * Get profile by ID
 */
export async function getProfileById(id: string): Promise<Profile> {
  const response = await apiClient.get<Profile>(`${endpoints.profiles()}/${id}`)
  return response.data
}

