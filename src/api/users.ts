import { apiClient } from './client'
import { endpoints } from './endpoints'
import type { User, UsersResponse } from '@/types'

/**
 * Get all users
 */
export async function getUsers(): Promise<User[]> {
  const response = await apiClient.get<UsersResponse>(endpoints.users())
  // BFF returns { data: User[], meta: { count: number } }
  return response.data.data
}

/**
 * Get user by ID
 */
export async function getUserById(id: string): Promise<User> {
  const response = await apiClient.get<User>(`${endpoints.users()}/${id}`)
  return response.data
}

