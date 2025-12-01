/**
 * Base HTTP client factory with Axios instance configuration
 * Provides request/response interceptors, error handling, and request ID propagation
 */

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import { getConfig } from '../config';

export interface ClientConfig {
  baseURL: string;
  timeout?: number;
  headers?: Record<string, string>;
}

export interface ApiError {
  message: string;
  statusCode?: number;
  requestId?: string;
  originalError?: unknown;
}

/**
 * Extracts meaningful error message from Axios error
 */
function extractErrorMessage(error: AxiosError): string {
  if (error.response) {
    // Server responded with error status
    const data = error.response.data;
    if (typeof data === 'object' && data !== null) {
      if ('message' in data && typeof data.message === 'string') {
        return data.message;
      }
      if ('error' in data && typeof data.error === 'string') {
        return data.error;
      }
    }
    return `Request failed with status ${error.response.status}: ${error.response.statusText}`;
  }

  if (error.request) {
    // Request was made but no response received
    return 'Network error: No response from server';
  }

  // Error in request setup
  return error.message || 'Unknown error occurred';
}

/**
 * Creates a configured Axios instance with interceptors
 */
export function createBaseClient(config: ClientConfig): AxiosInstance {
  const { baseURL, timeout, headers = {} } = config;
  const appConfig = getConfig();

  const client = axios.create({
    baseURL,
    timeout: timeout || appConfig.API_TIMEOUT,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });

  // Request interceptor: Add request ID and logging
  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      // Generate or propagate request ID
      const requestId = config.headers['x-request-id'] as string || uuidv4();
      config.headers['x-request-id'] = requestId;

      // Log request
      logger.debug(
        {
          method: config.method?.toUpperCase(),
          url: config.url,
          baseURL: config.baseURL,
          requestId,
        },
        'Outgoing HTTP request'
      );

      return config;
    },
    (error: AxiosError) => {
      logger.error({ err: error }, 'Request interceptor error');
      return Promise.reject(error);
    }
  );

  // Response interceptor: Logging and error transformation
  client.interceptors.response.use(
    (response: AxiosResponse) => {
      const requestId = response.config.headers['x-request-id'] as string;

      logger.debug(
        {
          method: response.config.method?.toUpperCase(),
          url: response.config.url,
          status: response.status,
          requestId,
        },
        'Incoming HTTP response'
      );

      return response;
    },
    (error: AxiosError) => {
      const requestId = error.config?.headers['x-request-id'] as string || 'unknown';
      const statusCode = error.response?.status;
      const errorMessage = extractErrorMessage(error);

      // Log error with context
      logger.error(
        {
          err: error,
          method: error.config?.method?.toUpperCase(),
          url: error.config?.url,
          statusCode,
          requestId,
          errorMessage,
        },
        'HTTP request failed'
      );

      // Transform to ApiError
      const apiError: ApiError = {
        message: errorMessage,
        statusCode,
        requestId,
        originalError: error.response?.data || error.message,
      };

      return Promise.reject(apiError);
    }
  );

  return client;
}

/**
 * Creates a base client with default configuration
 */
export function createDefaultClient(baseURL: string, timeout?: number): AxiosInstance {
  return createBaseClient({ baseURL, timeout });
}

