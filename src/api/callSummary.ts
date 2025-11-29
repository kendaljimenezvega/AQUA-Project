import { apiClient } from './client'
import { endpoints } from './endpoints'
import { buildQueryString } from '@/lib/api-helpers'
import type { CallSummaryResponse } from '@/types'

export interface CallSummaryFilters {
  transactionId?: string
  callId?: string
  companyId?: number
  projectId?: number
  agentName?: string
  date_from?: string
  date_to?: string
  page?: number
  page_size?: number
}

/**
 * Get call summary with optional filters
 */
export async function getCallSummary(filters?: CallSummaryFilters): Promise<CallSummaryResponse> {
  const queryString = filters ? buildQueryString(filters as Record<string, string | number | boolean | null | undefined>) : ''
  const response = await apiClient.get<CallSummaryResponse>(`${endpoints.callSummary()}${queryString}`)
  return response.data
}

