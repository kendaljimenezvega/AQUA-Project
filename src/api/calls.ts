import { apiClient } from './client'
import { endpoints } from './endpoints'
import { buildQueryString } from '@/lib/api-helpers'
import type { Call, CallFilters, CallsResponse, CallListItem, CallsListResponse } from '@/types'

/**
 * Get calls with optional filters from BFF
 * Returns CallListItem[] array (raw BFF response data)
 */
export async function getCalls(filters?: CallFilters): Promise<CallListItem[]> {
  // Build query params matching BFF expectations (OpenAPI convention)
  const params: Record<string, string | number> = {}

  if (filters?.companyId) params.companyId = filters.companyId
  if (filters?.projectId) params.projectId = filters.projectId
  if (filters?.agentId) params.agentId = filters.agentId
  if (filters?.date_from) params.dateFrom = filters.date_from
  if (filters?.date_to) params.dateTo = filters.date_to
  if (filters?.flagged) params.flagged = filters.flagged
  if (filters?.page) params.page = filters.page
  if (filters?.page_size) params.pageSize = filters.page_size

  const queryString = buildQueryString(params)

  // Call BFF endpoint - response is wrapped in { data, meta }
  const response = await apiClient.get<CallsListResponse>(`${endpoints.calls()}${queryString}`)

  // Extract data from BFF response wrapper
  return response.data.data
}

/**
 * Get a single call by ID
 */
export async function getCallById(id: string): Promise<Call> {
  const response = await apiClient.get<Call>(`${endpoints.calls()}/${id}`)
  return response.data
}

/**
 * Get call by transaction ID
 */
export async function getCallByTransactionId(transactionId: string): Promise<Call | null> {
  const calls = await getCalls({ transactionId })
  return calls.length > 0 ? calls[0] : null
}

