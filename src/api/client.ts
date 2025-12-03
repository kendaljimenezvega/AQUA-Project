import axios, { AxiosInstance, AxiosError } from 'axios'
import type { ApiError } from '@/types'
import { getApiBaseUrl } from '@/lib/api-helpers'

/**
 * Create and configure Axios instance
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000, // Increased timeout for BFF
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
    // Handle BFF error format: { error: { code, message }, requestId }
    if (error.response?.data && typeof error.response.data === 'object' && 'error' in error.response.data) {
      const bffError = (error.response.data as { error: { code?: string; message?: string } }).error
      const apiError: ApiError = {
        message: bffError.message || error.message || 'An unexpected error occurred',
        code: bffError.code || error.code,
        details: error.response.data,
      }
      return Promise.reject(apiError)
    }

    // Handle 404 Not Found
    if (error.response?.status === 404) {
      const apiError: ApiError = {
        message: `Endpoint not found: ${error.config?.url || 'Unknown endpoint'}. Please check if the BFF service is running and the route is correct.`,
        code: error.code,
        details: error.response?.data,
      }
      return Promise.reject(apiError)
    }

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
    // Network error (connection refused, timeout, etc.)
    if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
      return {
        message: 'Unable to connect to server. Please ensure the BFF service is running on port 3002.',
        code: error.code,
        details: error.response?.data,
      }
    }

    // Timeout error
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      return {
        message: 'Request timed out. The server may be slow or unavailable.',
        code: error.code,
        details: error.response?.data,
      }
    }

    // BFF error format
    if (error.response?.data && typeof error.response.data === 'object') {
      const data = error.response.data as any
      if (data.error?.message) {
        return {
          message: data.error.message,
          code: data.error.code || error.code,
          details: data,
        }
      }
      if (data.message) {
        return {
          message: data.message,
          code: error.code,
          details: data,
        }
      }
    }

    // HTTP error status
    if (error.response) {
      const status = error.response.status
      const statusText = error.response.statusText
      const responseData = error.response.data as unknown
      
      // 404 Not Found
      if (status === 404) {
        return {
          message: `Endpoint not found: ${error.config?.url || 'Unknown endpoint'}. Please check if the BFF service is running and the route is correct.`,
          code: error.code,
          details: responseData,
        }
      }
      
      const errorMessage = (responseData && typeof responseData === 'object' && 'message' in responseData)
        ? String((responseData as { message?: unknown }).message)
        : 'Please try again later.'
      
      return {
        message: `Server error (${status} ${statusText}). ${errorMessage}`,
        code: error.code,
        details: responseData,
      }
    }

    // Other axios errors
    return {
      message: error.message || 'An error occurred while making the request',
      code: error.code || undefined,
      details: undefined,
    }
  }

  if (error instanceof Error) {
    return {
      message: error.message,
    }
  }

  // Log unexpected errors for debugging
  console.error('Unexpected error type:', error)
  return {
    message: 'An unexpected error occurred. Please check the browser console for details.',
    details: error,
  }
}

