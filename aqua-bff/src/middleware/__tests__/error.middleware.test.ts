/**
 * Tests for Error Middleware
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { errorHandler, notFoundHandler } from '../error.middleware';
import {
  NotFoundError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  UpstreamError,
  WriteNotSupportedError,
} from '../../utils/errors';

// Mock the config
vi.mock('../../config', () => ({
  getConfig: vi.fn(() => ({
    NODE_ENV: 'test',
  })),
}));

// Mock the logger
vi.mock('../../utils/logger', () => ({
  logger: {
    error: vi.fn(),
  },
}));

describe('Error Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRequest = {
      method: 'GET',
      path: '/api/v1/test',
      headers: {
        'x-request-id': 'test-request-123',
      },
    };
    mockResponse = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    mockNext = vi.fn();
  });

  describe('errorHandler', () => {
    it('should handle ZodError with field details', () => {
      const zodError = new ZodError([
        {
          code: 'invalid_type',
          expected: 'string',
          received: 'number',
          path: ['name'],
          message: 'Expected string, received number',
        },
      ]);

      errorHandler(zodError, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: [
            {
              field: 'name',
              message: 'Expected string, received number',
            },
          ],
          requestId: 'test-request-123',
        },
      });
    });

    it('should handle ValidationError', () => {
      const error = new ValidationError('Custom validation failed');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Custom validation failed',
          requestId: 'test-request-123',
        },
      });
    });

    it('should handle NotFoundError', () => {
      const error = new NotFoundError('Resource not found');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'NOT_FOUND',
          message: 'Resource not found',
          requestId: 'test-request-123',
        },
      });
    });

    it('should handle UnauthorizedError', () => {
      const error = new UnauthorizedError('Authentication required');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
          requestId: 'test-request-123',
        },
      });
    });

    it('should handle ForbiddenError', () => {
      const error = new ForbiddenError('Access denied');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'FORBIDDEN',
          message: 'Access denied',
          requestId: 'test-request-123',
        },
      });
    });

    it('should handle ConflictError', () => {
      const error = new ConflictError('Resource conflict');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(409);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'CONFLICT',
          message: 'Resource conflict',
          requestId: 'test-request-123',
        },
      });
    });

    it('should handle WriteNotSupportedError', () => {
      const error = new WriteNotSupportedError('Write operation not supported');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(501);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'WRITE_NOT_SUPPORTED',
          message: 'Write operation not supported',
          requestId: 'test-request-123',
        },
      });
    });

    it('should handle UpstreamError', () => {
      const error = new UpstreamError('Backend service error');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(502);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'UPSTREAM_ERROR',
          message: 'Service temporarily unavailable',
          requestId: 'test-request-123',
        },
      });
    });

    it('should handle AxiosError ECONNREFUSED', () => {
      const axiosError = {
        name: 'AxiosError',
        message: 'Connection refused',
        code: 'ECONNREFUSED',
      } as any;

      errorHandler(axiosError, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(503);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'SERVICE_UNAVAILABLE',
          message: 'Backend service is unavailable',
          requestId: 'test-request-123',
        },
      });
    });

    it('should handle AxiosError ETIMEDOUT', () => {
      const axiosError = {
        name: 'AxiosError',
        message: 'Request timeout',
        code: 'ETIMEDOUT',
      } as any;

      errorHandler(axiosError, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(504);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'TIMEOUT',
          message: 'Request timed out',
          requestId: 'test-request-123',
        },
      });
    });

    it('should handle generic errors with 500 status', () => {
      const error = new Error('Unexpected error');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An unexpected error occurred',
          requestId: 'test-request-123',
        },
      });
    });

    it('should use unknown requestId when header is missing', () => {
      mockRequest.headers = {};
      const error = new Error('Test error');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            requestId: 'unknown',
          }),
        })
      );
    });
  });

  describe('notFoundHandler', () => {
    it('should return 404 with route information', () => {
      notFoundHandler(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'NOT_FOUND',
          message: 'Route not found: GET /api/v1/test',
          requestId: 'test-request-123',
        },
      });
    });

    it('should use unknown requestId when header is missing', () => {
      mockRequest.headers = {};
      notFoundHandler(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            requestId: 'unknown',
          }),
        })
      );
    });
  });
});

