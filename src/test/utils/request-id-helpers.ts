import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';

/**
 * Mock response with request ID header
 */
export function mockResponseWithRequestId<T>(
  data: T,
  requestId: string = 'test-request-id-123'
): AxiosResponse<T> {
  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: {
      'x-request-id': requestId,
    },
    config: {} as InternalAxiosRequestConfig,
  };
}

/**
 * Mock response without request ID header
 */
export function mockResponseWithoutRequestId<T>(
  data: T
): AxiosResponse<T> {
  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {} as InternalAxiosRequestConfig,
  };
}

/**
 * Mock error response with request ID header
 */
export function mockErrorResponseWithRequestId(
  status: number = 404,
  requestId: string = 'test-request-id-error-123'
) {
  return {
    response: {
      status,
      statusText: 'Not Found',
      data: { error: { message: 'Test error' } },
      headers: {
        'x-request-id': requestId,
      },
      config: {} as InternalAxiosRequestConfig,
    },
      config: {
        url: '/api/v1/calls',
        method: 'GET',
      } as InternalAxiosRequestConfig,
    message: 'Request failed',
  };
}

