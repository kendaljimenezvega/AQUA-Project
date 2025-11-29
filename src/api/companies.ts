import { apiClient } from './client'
import { endpoints } from './endpoints'
import type { Company, CompaniesResponse } from '@/types'

/**
 * Get all companies
 */
export async function getCompanies(): Promise<CompaniesResponse> {
  const response = await apiClient.get<CompaniesResponse>(endpoints.companies())
  return response.data
}

/**
 * Get company by ID
 */
export async function getCompanyById(id: string): Promise<Company> {
  const response = await apiClient.get<Company>(`${endpoints.companies()}/${id}`)
  return response.data
}

/**
 * Create a new company
 */
export async function createCompany(company: Omit<Company, 'id'>): Promise<Company> {
  const response = await apiClient.post<Company>(endpoints.companies(), company)
  return response.data
}

/**
 * Update a company
 */
export async function updateCompany(id: string, company: Partial<Company>): Promise<Company> {
  const response = await apiClient.put<Company>(`${endpoints.companies()}/${id}`, company)
  return response.data
}

/**
 * Delete a company
 */
export async function deleteCompany(id: string): Promise<void> {
  await apiClient.delete(`${endpoints.companies()}/${id}`)
}

