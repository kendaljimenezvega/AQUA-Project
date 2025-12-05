import { apiClient } from './client'
import { endpoints } from './endpoints'
import type { Role } from '@/types'

/**
 * Roles response type matching BFF response structure
 */
export interface RolesResponse {
  data: Role[]
  meta: {
    count: number
    cached?: boolean
  }
}

/**
 * Get all roles
 */
export async function getRoles(): Promise<RolesResponse> {
  const response = await apiClient.get<RolesResponse>(endpoints.roles())
  return response.data
}

