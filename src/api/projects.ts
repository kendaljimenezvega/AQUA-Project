import { apiClient } from './client'
import { endpoints } from './endpoints'
import type { Project, ProjectsResponse } from '@/types'

/**
 * Get all projects
 */
export async function getProjects(): Promise<ProjectsResponse> {
  const response = await apiClient.get<ProjectsResponse>(endpoints.projects())
  return response.data
}

/**
 * Get project by ID
 */
export async function getProjectById(id: string): Promise<Project> {
  const response = await apiClient.get<Project>(`${endpoints.projects()}/${id}`)
  return response.data
}

/**
 * Create a new project
 */
export async function createProject(project: Omit<Project, 'id'>): Promise<Project> {
  const response = await apiClient.post<Project>(endpoints.projects(), project)
  return response.data
}

/**
 * Update a project
 */
export async function updateProject(id: string, project: Partial<Project>): Promise<Project> {
  const response = await apiClient.put<Project>(`${endpoints.projects()}/${id}`, project)
  return response.data
}

/**
 * Delete a project
 */
export async function deleteProject(id: string): Promise<void> {
  await apiClient.delete(`${endpoints.projects()}/${id}`)
}

