import { apiClient } from "./client";
import { endpoints } from "./endpoints";
import { API_ENDPOINTS } from "@/constants/api";
import type { Project, ProjectsResponse } from "@/types";

/**
 * Get all projects
 */
export async function getProjects(): Promise<ProjectsResponse> {
  const response = await apiClient.get<
    | { data: ProjectsResponse; meta: { count: number; cached: boolean } }
    | ProjectsResponse
  >(endpoints.projects());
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
 * Get project by ID
 */
export async function getProjectById(id: string): Promise<Project> {
  const response = await apiClient.get<{ data: Project }>(
    `${endpoints.adminProjects()}/${id}`
  );
  return response.data.data;
}

/**
 * Create a new project
 */
export async function createProject(
  project: Omit<Project, "id">
): Promise<Project> {
  const response = await apiClient.post<{ data: Project; message: string }>(
    endpoints.adminProjects(),
    project
  );
  return response.data.data;
}

/**
 * Update a project
 */
export async function updateProject(
  id: string,
  project: Partial<Project>
): Promise<Project> {
  const response = await apiClient.put<{ data: Project; message: string }>(
    `${endpoints.adminProjects()}/${id}`,
    project
  );
  return response.data.data;
}

/**
 * Delete a project
 */
export async function deleteProject(id: string): Promise<void> {
  // Use path directly since apiClient already has baseURL configured
  await apiClient.delete(`${API_ENDPOINTS.ADMIN_PROJECTS}/${id}`);
}
