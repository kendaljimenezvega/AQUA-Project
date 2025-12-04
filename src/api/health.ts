/**
 * Health check API
 */

import { apiClient } from './client';

export interface HealthResponse {
  status: 'ok' | 'degraded' | 'down';
  timestamp: string;
  version: string;
  dependencies?: {
    jsonServer: 'ok' | 'degraded' | 'down';
    mockApi: 'ok' | 'degraded' | 'down';
  };
}

/**
 * Get health status from the BFF
 */
export async function getHealth(): Promise<HealthResponse> {
  try {
    const response = await apiClient.get<HealthResponse>('/health');
    return response.data;
  } catch (error) {
    // If health check fails, return degraded status
    return {
      status: 'down',
      timestamp: new Date().toISOString(),
      version: 'unknown',
      dependencies: {
        jsonServer: 'down',
        mockApi: 'down',
      },
    };
  }
}

