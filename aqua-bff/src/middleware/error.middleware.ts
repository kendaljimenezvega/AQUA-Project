import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { logger } from "../utils/logger";
import { getConfig } from "../config";
import {
  NotFoundError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  UpstreamError,
  WriteNotSupportedError,
  ConflictError,
} from "../utils/errors";

interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
    requestId?: string;
  };
}

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  const requestId =
    req.requestId || (req.headers["x-request-id"] as string) || "unknown";

  // Log the error
  logger.error(
    {
      requestId,
      method: req.method,
      path: req.path,
      error: {
        name: err.name,
        message: err.message,
        stack: getConfig().NODE_ENV === "development" ? err.stack : undefined,
      },
    },
    "Request error"
  );

  // Build error response
  const response: ErrorResponse = {
    error: {
      code: "INTERNAL_ERROR",
      message: "An unexpected error occurred",
      requestId,
    },
  };

  let statusCode = 500;

  // Handle specific error types
  if (err instanceof ZodError) {
    statusCode = 400;
    response.error.code = "VALIDATION_ERROR";
    response.error.message = "Invalid request data";
    response.error.details = err.errors.map((e) => ({
      field: e.path.join("."),
      message: e.message,
    }));
  } else if (err instanceof ValidationError) {
    statusCode = 400;
    response.error.code = "VALIDATION_ERROR";
    response.error.message = err.message;
  } else if (err instanceof NotFoundError) {
    statusCode = 404;
    response.error.code = "NOT_FOUND";
    response.error.message = err.message;
  } else if (err instanceof UnauthorizedError) {
    statusCode = 401;
    response.error.code = "UNAUTHORIZED";
    response.error.message = err.message;
  } else if (err instanceof ForbiddenError) {
    statusCode = 403;
    response.error.code = "FORBIDDEN";
    response.error.message = err.message;
  } else if (err instanceof ConflictError) {
    statusCode = 409;
    response.error.code = "CONFLICT";
    response.error.message = err.message;
  } else if (err instanceof WriteNotSupportedError) {
    statusCode = 501;
    response.error.code = "WRITE_NOT_SUPPORTED";
    response.error.message = err.message;
  } else if (err instanceof UpstreamError) {
    statusCode = 502;
    response.error.code = "UPSTREAM_ERROR";
    response.error.message = "Service temporarily unavailable";
    if (getConfig().NODE_ENV === "development") {
      response.error.details = { upstream: err.message };
    }
  } else if (err.name === "AxiosError") {
    const axiosErr = err as any;
    if (axiosErr.code === "ECONNREFUSED") {
      statusCode = 503;
      response.error.code = "SERVICE_UNAVAILABLE";
      response.error.message = "Backend service is unavailable";
    } else if (
      axiosErr.code === "ETIMEDOUT" ||
      axiosErr.code === "ECONNABORTED"
    ) {
      statusCode = 504;
      response.error.code = "TIMEOUT";
      response.error.message = "Request timed out";
    } else if (axiosErr.response) {
      statusCode = 502;
      response.error.code = "UPSTREAM_ERROR";
      response.error.message = "Error from backend service";
    }
  }

  // Never expose stack traces in production
  if (getConfig().NODE_ENV === "development" && !response.error.details) {
    response.error.details = { stack: err.stack };
  }

  res.status(statusCode).json(response);
};

// 404 handler for unknown routes
export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: `Route not found: ${req.method} ${req.path}`,
      requestId: req.requestId || req.headers["x-request-id"] || "unknown",
    },
  });
};
