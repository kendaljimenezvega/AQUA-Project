import { apiClient } from "./client";
import { endpoints } from "./endpoints";
import { API_ENDPOINTS } from "@/constants/api";
import type { Team, TeamsResponse } from "@/types";

/**
 * Get all teams
 */
export async function getTeams(): Promise<TeamsResponse> {
  const response = await apiClient.get<
    | { data: TeamsResponse; meta: { count: number; cached: boolean } }
    | TeamsResponse
  >(endpoints.teams());
  // BFF returns { data: [...], meta: {...} }, extract the data array
  const responseData = response.data;
  if (
    responseData &&
    typeof responseData === "object" &&
    "data" in responseData &&
    Array.isArray(responseData.data)
  ) {
    return responseData.data;
  }
  // Fallback: if it's already an array (legacy format)
  return Array.isArray(responseData) ? responseData : [];
}

/**
 * Get team by ID
 */
export async function getTeamById(id: string): Promise<Team> {
  const response = await apiClient.get<{ data: Team }>(
    `${endpoints.adminTeams()}/${id}`
  );
  return response.data.data;
}

/**
 * Create a new team
 */
export async function createTeam(team: Omit<Team, "id">): Promise<Team> {
  const response = await apiClient.post<{ data: Team; message: string }>(
    endpoints.adminTeams(),
    team
  );
  return response.data.data;
}

/**
 * Update a team
 */
export async function updateTeam(
  id: string,
  team: Partial<Team>
): Promise<Team> {
  const response = await apiClient.put<{ data: Team; message: string }>(
    `${endpoints.adminTeams()}/${id}`,
    team
  );
  return response.data.data;
}

/**
 * Delete a team
 */
export async function deleteTeam(id: string): Promise<void> {
  // Use path directly since apiClient already has baseURL configured
  await apiClient.delete(`${API_ENDPOINTS.ADMIN_TEAMS}/${id}`);
}
