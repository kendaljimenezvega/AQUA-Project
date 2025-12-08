import { apiClient } from "./client";
import { endpoints } from "./endpoints";
import { API_ENDPOINTS } from "@/constants/api";
import type { Company, CompaniesResponse } from "@/types";

/**
 * Get all companies
 */
export async function getCompanies(): Promise<CompaniesResponse> {
  const response = await apiClient.get<
    | { data: CompaniesResponse; meta: { count: number; cached: boolean } }
    | CompaniesResponse
  >(endpoints.companies());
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
 * Get company by ID
 */
export async function getCompanyById(id: string): Promise<Company> {
  const response = await apiClient.get<{ data: Company }>(
    `${endpoints.adminCompanies()}/${id}`
  );
  return response.data.data;
}

/**
 * Create a new company
 */
export async function createCompany(
  company: Omit<Company, "id">
): Promise<Company> {
  const response = await apiClient.post<{ data: Company; message: string }>(
    endpoints.adminCompanies(),
    company
  );
  return response.data.data;
}

/**
 * Update a company
 */
export async function updateCompany(
  id: string,
  company: Partial<Company>
): Promise<Company> {
  const response = await apiClient.put<{ data: Company; message: string }>(
    `${endpoints.adminCompanies()}/${id}`,
    company
  );
  return response.data.data;
}

/**
 * Delete a company
 */
export async function deleteCompany(id: string): Promise<void> {
  // Use path directly since apiClient already has baseURL configured
  await apiClient.delete(`${API_ENDPOINTS.ADMIN_COMPANIES}/${id}`);
}
