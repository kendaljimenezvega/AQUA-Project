import { apiClient } from "./client";
import { endpoints } from "./endpoints";
import type { Agent, AgentsResponse } from "@/types";

/**
 * Get all agents
 */
export async function getAgents(): Promise<AgentsResponse> {
  const response = await apiClient.get<
    | { data: AgentsResponse; meta: { count: number; cached: boolean } }
    | AgentsResponse
  >(endpoints.agents());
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
 * Get agent by ID
 */
export async function getAgentById(id: string): Promise<Agent> {
  const response = await apiClient.get<{ data: Agent }>(
    `${endpoints.adminAgents()}/${id}`
  );
  return response.data.data;
}

/**
 * Create a new agent
 */
export async function createAgent(agent: Omit<Agent, "id">): Promise<Agent> {
  const response = await apiClient.post<{ data: Agent; message: string }>(
    endpoints.adminAgents(),
    agent
  );
  return response.data.data;
}

/**
 * Update an agent
 */
export async function updateAgent(
  id: string,
  agent: Partial<Agent>
): Promise<Agent> {
  const response = await apiClient.put<{ data: Agent; message: string }>(
    `${endpoints.adminAgents()}/${id}`,
    agent
  );
  return response.data.data;
}

/**
 * Delete an agent
 */
export async function deleteAgent(id: string): Promise<void> {
  await apiClient.delete(`${endpoints.adminAgents()}/${id}`);
}
