import axios, { AxiosInstance, AxiosError } from "axios";
import type { ApiError } from "@/types";
import { getApiBaseUrl } from "@/lib/api-helpers";
import { useProfileStore } from "@/store/profileStore";
import { getUserAndRoleIds } from "@/lib/profile-mapping";
import { getRoleNameFromProfile } from "@/lib/access-control";

/**
 * Create and configure Axios instance
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 15000, // Increased timeout for BFF
});

/**
 * Request interceptor
 */
apiClient.interceptors.request.use(
  (config) => {
    // Add x-user-id, x-role-id, and x-role-name headers for BFF endpoints
    // Only add if not already present (allow override)
    // Check both lowercase and capitalized versions
    const hasUserId = config.headers['x-user-id'] || config.headers['X-User-Id'];
    const hasRoleId = config.headers['x-role-id'] || config.headers['X-Role-Id'];
    const hasRoleName = config.headers['x-role-name'] || config.headers['X-Role-Name'];

    if (!hasUserId || !hasRoleId || !hasRoleName) {
      // Get profile from store (using getState to avoid hook rules)
      const state = useProfileStore.getState();
      const selectedProfile = state.selectedProfile;
      const selectedAgentId = state.selectedAgentId; // Get selected agent ID for CSA role

      if (selectedProfile) {
        const ids = getUserAndRoleIds(selectedProfile, selectedAgentId);
        if (ids) {
          if (!hasUserId) {
            config.headers['x-user-id'] = ids.userId;
          }
          if (!hasRoleId) {
            config.headers['x-role-id'] = ids.roleId;
          }
          // Set x-role-name using mapped role name (matches BFF expectations)
          // Backend expects "Entity Administrator", not "Tenant Admin"
          if (!hasRoleName) {
            const roleName = getRoleNameFromProfile(selectedProfile);
            if (roleName) {
              config.headers['x-role-name'] = roleName;
            }
          }
        }
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor for error handling and request ID logging
 */
apiClient.interceptors.response.use(
  (response) => {
    // Extract request ID from response headers (case-insensitive)
    const requestId =
      response.headers['x-request-id'] ||
      response.headers['X-Request-Id'] ||
      null;

    // Log request IDs for calls list, call details, and statistics requests
    const url = response.config.url || '';
    const shouldLog =
      url.includes('/calls') || url.includes('/statistics');

    if (shouldLog && requestId && import.meta.env.DEV) {
      console.log(
        `[API Request] ${response.config.method?.toUpperCase()} ${url}`,
        {
          requestId,
          status: response.status,
          timestamp: new Date().toISOString(),
        }
      );
    }

    // Attach request ID to response data for hooks to access
    // Handle nested data structure: response.data.data (for call details)
    // and direct data structure: response.data (for calls list)
    if (requestId && response.data && typeof response.data === 'object') {
      // Attach to outer wrapper
      (response.data as { _requestId?: string })._requestId = requestId;

      // Also attach to inner data if it exists (for call details: response.data.data)
      const responseData = response.data as { data?: unknown; _requestId?: string };
      if ('data' in responseData &&
          responseData.data &&
          typeof responseData.data === 'object') {
        (responseData.data as { _requestId?: string })._requestId = requestId;
      }
    }

    return response;
  },
  (error: AxiosError) => {
    // Extract request ID from error response headers for logging
    const requestId =
      error.response?.headers['x-request-id'] ||
      error.response?.headers['X-Request-Id'] ||
      'unknown';

    // Log request ID in error cases for debugging
    const url = error.config?.url || '';
    const fullUrl = error.config?.baseURL
      ? `${error.config.baseURL}${url}`
      : url;
    const shouldLog =
      url.includes('/calls') || url.includes('/statistics');

    if (shouldLog && import.meta.env.DEV) {
      console.error(
        `[API Error] ${error.config?.method?.toUpperCase()} ${fullUrl}`,
        {
          requestId,
          status: error.response?.status,
          message: error.message,
          code: error.code,
          baseURL: error.config?.baseURL,
        }
      );
    }

    // Handle ERR_EMPTY_RESPONSE specifically
    if (error.code === "ERR_EMPTY_RESPONSE" || error.message.includes("ERR_EMPTY_RESPONSE")) {
      const apiError: ApiError = {
        message: `Server closed connection without sending data. Check if BFF is accessible at ${error.config?.baseURL || 'http://localhost:3002'}.`,
        code: error.code || "ERR_EMPTY_RESPONSE",
        details: {
          url: fullUrl,
          baseURL: error.config?.baseURL,
          method: error.config?.method,
        },
      };
      return Promise.reject(apiError);
    }

    // Handle BFF error format: { error: { code, message }, requestId }
    if (
      error.response?.data &&
      typeof error.response.data === "object" &&
      "error" in error.response.data
    ) {
      const bffError = (
        error.response.data as { error: { code?: string; message?: string } }
      ).error;
      const apiError: ApiError = {
        message:
          bffError.message || error.message || "An unexpected error occurred",
        code: bffError.code || error.code,
        details: error.response.data,
      };
      return Promise.reject(apiError);
    }

    // Handle 404 Not Found - check if it's a BFF error response first
    if (error.response?.status === 404) {
      // Check if response has BFF error format
      if (
        error.response.data &&
        typeof error.response.data === "object" &&
        "error" in error.response.data
      ) {
        const bffError = (
          error.response.data as { error: { code?: string; message?: string } }
        ).error;
        const apiError: ApiError = {
          message: bffError.message || "Resource not found",
          code: bffError.code || "NOT_FOUND",
          details: error.response.data,
        };
        return Promise.reject(apiError);
      }

      // Generic 404 for endpoint not found
      const apiError: ApiError = {
        message: `Endpoint not found: ${
          error.config?.url || "Unknown endpoint"
        }. Please check if the BFF service is running and the route is correct.`,
        code: error.code,
        details: error.response?.data,
      };
      return Promise.reject(apiError);
    }

    const apiError: ApiError = {
      message: error.message || "An unexpected error occurred",
      code: error.code,
      details: error.response?.data,
    };
    return Promise.reject(apiError);
  }
);

/**
 * Helper function to handle API errors
 */
export function handleApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    // Network error (connection refused, timeout, etc.)
    if (error.code === "ECONNREFUSED" || error.code === "ERR_NETWORK") {
      return {
        message:
          "Unable to connect to server. Please ensure the BFF service is running on port 3002.",
        code: error.code,
        details: error.response?.data,
      };
    }

    // Empty response error (server closed connection without sending data)
    if (error.code === "ERR_EMPTY_RESPONSE" || error.message.includes("ERR_EMPTY_RESPONSE")) {
      const baseURL = error.config?.baseURL || "unknown";
      return {
        message:
          `Server closed connection without sending data. Check if BFF is running at ${baseURL}. Try refreshing the page or restarting services.`,
        code: error.code || "ERR_EMPTY_RESPONSE",
        details: {
          url: error.config?.url,
          baseURL: error.config?.baseURL,
          method: error.config?.method,
        },
      };
    }

    // Timeout error
    if (error.code === "ECONNABORTED" || error.message.includes("timeout")) {
      return {
        message: "Request timed out. The server may be slow or unavailable.",
        code: error.code,
        details: error.response?.data,
      };
    }

    // BFF error format: { error: { code, message }, requestId? }
    if (error.response?.data && typeof error.response.data === "object") {
      const data = error.response.data as Record<string, unknown>;

      // Check for BFF error format first
      if (data.error && typeof data.error === "object" && data.error !== null) {
        const errorObj = data.error as { code?: string; message?: string };
        return {
          message: errorObj.message || "An error occurred",
          code: errorObj.code || error.code,
          details: data,
        };
      }

      // Fallback to direct message property
      if (typeof data.message === "string") {
        return {
          message: data.message,
          code: error.code,
          details: data,
        };
      }
    }

    // HTTP error status
    if (error.response) {
      const status = error.response.status;
      const statusText = error.response.statusText;
      const responseData = error.response.data as unknown;

      // 404 Not Found - check if it's a BFF error response first
      if (status === 404) {
        // Check if response has BFF error format
        if (
          responseData &&
          typeof responseData === "object" &&
          "error" in responseData
        ) {
          const errorData = responseData as {
            error?: { code?: string; message?: string };
          };
          if (errorData.error?.message) {
            return {
              message: errorData.error.message,
              code: errorData.error.code || "NOT_FOUND",
              details: responseData,
            };
          }
        }

        // Generic 404 for endpoint not found
        return {
          message: `Endpoint not found: ${
            error.config?.url || "Unknown endpoint"
          }. Please check if the BFF service is running and the route is correct.`,
          code: error.code,
          details: responseData,
        };
      }

      const errorMessage =
        responseData &&
        typeof responseData === "object" &&
        "message" in responseData
          ? String((responseData as { message?: unknown }).message)
          : "Please try again later.";

      return {
        message: `Server error (${status} ${statusText}). ${errorMessage}`,
        code: error.code,
        details: responseData,
      };
    }

    // Other axios errors
    return {
      message: error.message || "An error occurred while making the request",
      code: error.code || undefined,
      details: undefined,
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
    };
  }

  // Log unexpected errors for debugging
  console.error("Unexpected error type:", error);

  // Try to extract any useful information from the error
  let errorMessage = "An unexpected error occurred";
  if (error && typeof error === "object") {
    // Check if error has a message property
    if ("message" in error && typeof error.message === "string") {
      errorMessage = error.message;
    } else if (
      "error" in error &&
      typeof error.error === "object" &&
      error.error !== null
    ) {
      const err = error.error as { message?: string };
      if (err.message) {
        errorMessage = err.message;
      }
    }
  }

  return {
    message: errorMessage,
    details: error,
  };
}
