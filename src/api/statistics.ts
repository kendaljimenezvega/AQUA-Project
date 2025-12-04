import { apiClient } from './client'
import { endpoints } from './endpoints'
import { buildQueryString } from '@/lib/api-helpers'
import type { StatisticsResponse, StatisticsFilters, DrillthroughResponse, DrillthroughFilters } from '@/types/statistics'

/**
 * Get statistics with optional filters
 */
export async function getStatistics(filters?: StatisticsFilters): Promise<StatisticsResponse> {
  const queryString = filters ? buildQueryString(filters as Record<string, string | number | boolean | null | undefined>) : ''
  const response = await apiClient.get<StatisticsResponse>(`${endpoints.statistics()}${queryString}`)
  return response.data
}

/**
 * Get drillthrough calls based on statistics filters
 */
export async function getStatisticsDrillthrough(filters?: DrillthroughFilters): Promise<DrillthroughResponse> {
  const queryString = filters ? buildQueryString(filters as Record<string, string | number | boolean | null | undefined>) : ''
  const response = await apiClient.get<DrillthroughResponse>(`${endpoints.statisticsDrillthrough()}${queryString}`)
  return response.data
}

