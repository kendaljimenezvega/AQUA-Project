import { apiClient } from './client'
import { endpoints } from './endpoints'
import { buildQueryString } from '@/lib/api-helpers'
import type { Call, CallFilters, CallListItem, CallsListResponse } from '@/types'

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
 * Note: This function may not work correctly with BFF as transactionId filtering
 * may not be supported. Consider using getCallById with callId instead.
 */
export async function getCallByTransactionId(transactionId: string): Promise<Call | null> {
  // BFF doesn't support transactionId filter directly
  // This would need to be implemented in BFF or use a different approach
  const calls = await getCalls()
  const found = calls.find(call => call.transactionId === transactionId)
  if (!found) return null
  
  // CallListItem doesn't match Call type, need to fetch full call details
  // For now, return null as this endpoint needs BFF support
  return null
}

