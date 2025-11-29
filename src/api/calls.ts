import { apiClient } from './client'
import { endpoints } from './endpoints'
import { buildQueryString } from '@/lib/api-helpers'
import type { Call, CallFilters, CallsResponse } from '@/types'

/**
 * Get calls with optional filters
 */
export async function getCalls(filters?: CallFilters): Promise<CallsResponse> {
  const queryString = filters ? buildQueryString(filters as Record<string, string | number | boolean | null | undefined>) : ''
  const response = await apiClient.get<CallsResponse>(`${endpoints.calls()}${queryString}`)
  return response.data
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

