/**
 * Custom Error Classes
 * Shared error types for the application
 */

export class ApiError extends Error {
  constructor(message: string, public statusCode: number = 500) {
    super(message);
    this.name = 'ApiError';
  }
}

export class NotFoundError extends ApiError {
  constructor(message: string = 'Resource not found') {
    super(message, 404);
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends ApiError {
  constructor(message: string = 'Validation failed') {
    super(message, 400);
    this.name = 'ValidationError';
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message: string = 'Authentication required') {
    super(message, 401);
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends ApiError {
  constructor(message: string = 'Access denied') {
    super(message, 403);
    this.name = 'ForbiddenError';
  }
}

export class ConflictError extends ApiError {
  constructor(message: string = 'Resource conflict') {
    super(message, 409);
    this.name = 'ConflictError';
  }
}

export class UpstreamError extends ApiError {
  constructor(message: string = 'Upstream service error') {
    super(message, 502);
    this.name = 'UpstreamError';
  }
}

export class WriteNotSupportedError extends ApiError {
  constructor(message: string = 'Write operation not supported') {
    super(message, 501);
    this.name = 'WriteNotSupportedError';
  }
}

