import { apiClient } from './client'
import { endpoints } from './endpoints'
import type { Team, TeamsResponse } from '@/types'

/**
 * Get all teams
 */
export async function getTeams(): Promise<TeamsResponse> {
  const response = await apiClient.get<TeamsResponse>(endpoints.teams())
  return response.data
}

/**
 * Get team by ID
 */
export async function getTeamById(id: string): Promise<Team> {
  const response = await apiClient.get<Team>(`${endpoints.teams()}/${id}`)
  return response.data
}

/**
 * Create a new team
 */
export async function createTeam(team: Omit<Team, 'id'>): Promise<Team> {
  const response = await apiClient.post<Team>(endpoints.teams(), team)
  return response.data
}

/**
 * Update a team
 */
export async function updateTeam(id: string, team: Partial<Team>): Promise<Team> {
  const response = await apiClient.put<Team>(`${endpoints.teams()}/${id}`, team)
  return response.data
}

/**
 * Delete a team
 */
export async function deleteTeam(id: string): Promise<void> {
  await apiClient.delete(`${endpoints.teams()}/${id}`)
}

