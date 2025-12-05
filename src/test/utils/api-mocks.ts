import { vi } from "vitest";
import { apiClient } from "@/api/client";
import type { CallListItem } from "@/types";
import type { CallDetailsResponse } from "@/api/calls";

/**
 * Mock successful calls list response
 * @param calls - Array of call list items to return
 * @param meta - Optional metadata (count, page, etc.)
 */
export function mockCallsListResponse(
  calls: CallListItem[] = [],
  meta?: {
    count?: number;
    page?: number;
    pageSize?: number;
    totalPages?: number;
  }
) {
  const defaultMeta = {
    count: calls.length,
    page: meta?.page || 1,
    pageSize: meta?.pageSize || 20,
    totalPages:
      meta?.totalPages || Math.ceil(calls.length / (meta?.pageSize || 20)),
  };

  vi.mocked(apiClient.get).mockResolvedValueOnce({
    data: {
      data: calls,
      meta: { ...defaultMeta, ...meta },
    },
  } as never);
}

/**
 * Mock successful call details response
 * @param call - Call details to return
 */
export function mockCallDetailsResponse(call: CallDetailsResponse) {
  vi.mocked(apiClient.get).mockResolvedValueOnce({
    data: {
      data: call,
    },
  } as never);
}

/**
 * Mock API error response
 * @param status - HTTP status code
 * @param message - Error message
 */
export function mockApiError(status: number, message: string) {
  vi.mocked(apiClient.get).mockRejectedValueOnce({
    response: {
      status,
      data: { error: message },
    },
  } as never);
}

/**
 * Mock successful POST response (for saves, updates, etc.)
 * @param data - Response data
 */
export function mockPostResponse<T>(data: T) {
  vi.mocked(apiClient.post).mockResolvedValueOnce({
    data: {
      success: true,
      data,
    },
  } as never);
}

/**
 * Mock POST error response
 * @param status - HTTP status code
 * @param message - Error message
 */
export function mockPostError(status: number, message: string) {
  vi.mocked(apiClient.post).mockRejectedValueOnce({
    response: {
      status,
      data: { error: message },
    },
  } as never);
}
