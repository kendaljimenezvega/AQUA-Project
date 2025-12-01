import axios, { AxiosInstance, AxiosError } from 'axios'
import type { ApiError } from '@/types'
import { getApiBaseUrl } from '@/lib/api-helpers'

/**
 * Create and configure Axios instance
 * NOTE: Frontend API connections are currently disabled
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 5000, // Reduced timeout since connections are disabled
})

/**
 * Request interceptor
 */
apiClient.interceptors.request.use(
  (config) => {
    // Add any auth tokens or headers here if needed
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

/**
 * Response interceptor for error handling
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const apiError: ApiError = {
      message: error.message || 'An unexpected error occurred',
      code: error.code,
      details: error.response?.data,
    }
    return Promise.reject(apiError)
  }
)

/**
 * Helper function to handle API errors
 */
export function handleApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    return {
      message: error.response?.data?.message || error.message || 'An error occurred',
      code: error.code,
      details: error.response?.data,
    }
  }

  if (error instanceof Error) {
    return {
      message: error.message,
    }
  }

  return {
    message: 'An unexpected error occurred',
    details: error,
  }
}

