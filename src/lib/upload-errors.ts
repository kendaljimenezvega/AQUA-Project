/**
 * Upload error handling utilities
 */

export type ErrorSeverity = "error" | "warning" | "info";

export interface ErrorAction {
  label: string;
  action: () => void;
  primary: boolean;
}

export interface ErrorMessage {
  severity: ErrorSeverity;
  title: string;
  message: string;
  actions: ErrorAction[];
  recoverable: boolean;
  code?: string;
  statusCode?: number;
}

export enum ErrorCode {
  // Validation Errors
  INVALID_FILE_TYPE = "INVALID_FILE_TYPE",
  FILE_TOO_LARGE = "FILE_TOO_LARGE",
  BATCH_TOO_LARGE = "BATCH_TOO_LARGE",
  MISSING_METADATA = "MISSING_METADATA",
  DUPLICATE_FILE = "DUPLICATE_FILE",

  // Network Errors
  NETWORK_TIMEOUT = "NETWORK_TIMEOUT",
  CONNECTION_LOST = "CONNECTION_LOST",
  NO_INTERNET = "NO_INTERNET",
  NETWORK_ERROR = "NETWORK_ERROR",

  // Server Errors
  BAD_REQUEST = "BAD_REQUEST",
  UNAUTHORIZED = "UNAUTHORIZED",
  FILE_TOO_LARGE_SERVER = "FILE_TOO_LARGE_SERVER",
  UNSUPPORTED_TYPE = "UNSUPPORTED_TYPE",
  RATE_LIMITED = "RATE_LIMITED",
  SERVER_ERROR = "SERVER_ERROR",
  SERVICE_UNAVAILABLE = "SERVICE_UNAVAILABLE",

  // Client Errors
  CANCELLED = "CANCELLED",
  UNKNOWN = "UNKNOWN",
}

/**
 * Map error to user-friendly error message
 */
export function mapUploadErrorToMessage(
  error: unknown,
  fileName?: string,
  fileSize?: string
): ErrorMessage {
  // Handle UploadError from API
  if (
    error &&
    typeof error === "object" &&
    "name" in error &&
    error.name === "UploadError"
  ) {
    const uploadError = error as unknown as {
      message: string;
      code?: string;
      statusCode?: number;
    };

    // Map by status code first
    if (uploadError.statusCode) {
      return mapStatusCodeToError(
        uploadError.statusCode,
        uploadError.message,
        fileName,
        fileSize
      );
    }

    // Map by error code
    if (uploadError.code) {
      return mapErrorCodeToMessage(
        uploadError.code,
        uploadError.message,
        fileName,
        fileSize
      );
    }

    // Generic upload error
    return {
      severity: "error",
      title: "Upload Failed",
      message: uploadError.message,
      actions: [
        {
          label: "Retry",
          action: () => {},
          primary: true,
        },
        {
          label: "Dismiss",
          action: () => {},
          primary: false,
        },
      ],
      recoverable: true,
      code: uploadError.code,
      statusCode: uploadError.statusCode,
    };
  }

  // Handle Error objects
  if (error instanceof Error) {
    const message = error.message.toLowerCase();

    if (message.includes("timeout") || message.includes("timed out")) {
      return {
        severity: "error",
        title: "Upload Timeout",
        message: "Upload timed out. Check your connection and try again.",
        actions: [
          { label: "Retry", action: () => {}, primary: true },
          { label: "Cancel", action: () => {}, primary: false },
        ],
        recoverable: true,
        code: ErrorCode.NETWORK_TIMEOUT,
      };
    }

    if (message.includes("network") || message.includes("connection")) {
      return {
        severity: "error",
        title: "Network Error",
        message: "Network error. Please check your connection and try again.",
        actions: [
          { label: "Retry", action: () => {}, primary: true },
          { label: "Cancel", action: () => {}, primary: false },
        ],
        recoverable: true,
        code: ErrorCode.NETWORK_ERROR,
      };
    }

    if (message.includes("cancelled") || message.includes("cancel")) {
      return {
        severity: "info",
        title: "Upload Cancelled",
        message: "Upload was cancelled.",
        actions: [],
        recoverable: false,
        code: ErrorCode.CANCELLED,
      };
    }
  }

  // Unknown error
  return {
    severity: "error",
    title: "Upload Failed",
    message: "An unexpected error occurred during upload. Please try again.",
    actions: [
      { label: "Retry", action: () => {}, primary: true },
      { label: "Dismiss", action: () => {}, primary: false },
    ],
    recoverable: true,
    code: ErrorCode.UNKNOWN,
  };
}

/**
 * Map HTTP status code to error message
 */
function mapStatusCodeToError(
  statusCode: number,
  serverMessage?: string,
  fileName?: string,
  fileSize?: string
): ErrorMessage {
  switch (statusCode) {
    case 400:
      return {
        severity: "error",
        title: "Invalid Request",
        message:
          serverMessage ||
          "Invalid upload request. Please check your file and try again.",
        actions: [
          { label: "Retry", action: () => {}, primary: true },
          { label: "Contact Support", action: () => {}, primary: false },
        ],
        recoverable: true,
        code: ErrorCode.BAD_REQUEST,
        statusCode: 400,
      };

    case 401:
      return {
        severity: "error",
        title: "Session Expired",
        message: "Session expired. Please log in again.",
        actions: [{ label: "Login", action: () => {}, primary: true }],
        recoverable: false,
        code: ErrorCode.UNAUTHORIZED,
        statusCode: 401,
      };

    case 413:
      return {
        severity: "error",
        title: "File Too Large",
        message: fileName
          ? `"${fileName}" ${
              fileSize ? `(${fileSize}) ` : ""
            }exceeds the maximum allowed size.`
          : "File size exceeds the maximum allowed limit.",
        actions: [{ label: "Remove", action: () => {}, primary: true }],
        recoverable: false,
        code: ErrorCode.FILE_TOO_LARGE_SERVER,
        statusCode: 413,
      };

    case 415:
      return {
        severity: "error",
        title: "Unsupported File Type",
        message: fileName
          ? `"${fileName}" is not a supported file type. Only MP3 files are allowed.`
          : "File type not supported by server. Only MP3 files are allowed.",
        actions: [{ label: "Remove", action: () => {}, primary: true }],
        recoverable: false,
        code: ErrorCode.UNSUPPORTED_TYPE,
        statusCode: 415,
      };

    case 429:
      return {
        severity: "warning",
        title: "Too Many Requests",
        message: "Too many uploads. Please wait a moment and try again.",
        actions: [
          { label: "Wait & Retry", action: () => {}, primary: true },
          { label: "Cancel", action: () => {}, primary: false },
        ],
        recoverable: true,
        code: ErrorCode.RATE_LIMITED,
        statusCode: 429,
      };

    case 500:
      return {
        severity: "error",
        title: "Server Error",
        message: "Server error occurred. Please try again later.",
        actions: [
          { label: "Retry", action: () => {}, primary: true },
          { label: "Contact Support", action: () => {}, primary: false },
        ],
        recoverable: true,
        code: ErrorCode.SERVER_ERROR,
        statusCode: 500,
      };

    case 503:
      return {
        severity: "error",
        title: "Service Unavailable",
        message: "Service temporarily unavailable. Try again in a few minutes.",
        actions: [
          { label: "Retry Later", action: () => {}, primary: true },
          { label: "Cancel", action: () => {}, primary: false },
        ],
        recoverable: true,
        code: ErrorCode.SERVICE_UNAVAILABLE,
        statusCode: 503,
      };

    default:
      return {
        severity: "error",
        title: "Upload Failed",
        message:
          serverMessage ||
          `Server returned error ${statusCode}. Please try again.`,
        actions: [
          { label: "Retry", action: () => {}, primary: true },
          { label: "Dismiss", action: () => {}, primary: false },
        ],
        recoverable: true,
        code: ErrorCode.UNKNOWN,
        statusCode,
      };
  }
}

/**
 * Map error code to error message
 */
function mapErrorCodeToMessage(
  code: string,
  message?: string,
  fileName?: string,
  fileSize?: string
): ErrorMessage {
  switch (code) {
    case ErrorCode.INVALID_FILE_TYPE:
      return {
        severity: "error",
        title: "Invalid File Type",
        message: fileName
          ? `Only MP3 files are allowed. "${fileName}" is not a valid MP3 file.`
          : "Only MP3 files are allowed.",
        actions: [
          { label: "Remove", action: () => {}, primary: true },
          { label: "Change File", action: () => {}, primary: false },
        ],
        recoverable: false,
        code: ErrorCode.INVALID_FILE_TYPE,
      };

    case ErrorCode.FILE_TOO_LARGE:
      return {
        severity: "error",
        title: "File Too Large",
        message: fileName
          ? `"${fileName}" ${
              fileSize ? `(${fileSize}) ` : ""
            }exceeds the maximum allowed size of 100 MB.`
          : "File exceeds the maximum allowed size of 100 MB.",
        actions: [
          { label: "Remove", action: () => {}, primary: true },
          { label: "Split File", action: () => {}, primary: false },
        ],
        recoverable: false,
        code: ErrorCode.FILE_TOO_LARGE,
      };

    case ErrorCode.BATCH_TOO_LARGE:
      return {
        severity: "error",
        title: "Batch Too Large",
        message: fileSize
          ? `Total batch size (${fileSize}) exceeds the 300 MB limit. Remove some files to continue.`
          : "Total batch size exceeds the 300 MB limit. Remove some files to continue.",
        actions: [{ label: "Remove Files", action: () => {}, primary: true }],
        recoverable: false,
        code: ErrorCode.BATCH_TOO_LARGE,
      };

    case ErrorCode.MISSING_METADATA:
      return {
        severity: "error",
        title: "Missing Metadata",
        message: "Please select Agent, Company, and Project before uploading.",
        actions: [],
        recoverable: false,
        code: ErrorCode.MISSING_METADATA,
      };

    case ErrorCode.DUPLICATE_FILE:
      return {
        severity: "warning",
        title: "Duplicate File",
        message: fileName
          ? `"${fileName}" is already in the upload queue.`
          : "This file is already in the upload queue.",
        actions: [
          { label: "Keep", action: () => {}, primary: false },
          { label: "Remove", action: () => {}, primary: true },
        ],
        recoverable: false,
        code: ErrorCode.DUPLICATE_FILE,
      };

    case ErrorCode.NETWORK_TIMEOUT:
      return {
        severity: "error",
        title: "Upload Timeout",
        message: "Upload timed out. Check your connection and try again.",
        actions: [
          { label: "Retry", action: () => {}, primary: true },
          { label: "Cancel", action: () => {}, primary: false },
        ],
        recoverable: true,
        code: ErrorCode.NETWORK_TIMEOUT,
      };

    case ErrorCode.CONNECTION_LOST:
      return {
        severity: "error",
        title: "Connection Lost",
        message: "Connection lost during upload. Your progress has been saved.",
        actions: [
          { label: "Resume", action: () => {}, primary: true },
          { label: "Cancel", action: () => {}, primary: false },
        ],
        recoverable: true,
        code: ErrorCode.CONNECTION_LOST,
      };

    case ErrorCode.NO_INTERNET:
      return {
        severity: "error",
        title: "No Internet Connection",
        message: "No internet connection. Connect to a network and try again.",
        actions: [{ label: "Retry", action: () => {}, primary: true }],
        recoverable: true,
        code: ErrorCode.NO_INTERNET,
      };

    default:
      return {
        severity: "error",
        title: "Upload Failed",
        message: message || "An unexpected error occurred during upload.",
        actions: [
          { label: "Retry", action: () => {}, primary: true },
          { label: "Dismiss", action: () => {}, primary: false },
        ],
        recoverable: true,
        code: code as ErrorCode,
      };
  }
}

/**
 * Log error for debugging
 */
export function logUploadError(error: unknown, context: string): void {
  const errorInfo = {
    message: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined,
    timestamp: new Date().toISOString(),
    context,
  };

  console.error(`[Upload Error] ${context}:`, errorInfo);

  // Optional: Send to error tracking service (Sentry, etc.)
  // if (window.Sentry) {
  //   window.Sentry.captureException(error, { extra: errorInfo })
  // }
}
