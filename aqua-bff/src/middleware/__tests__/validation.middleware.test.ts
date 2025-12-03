/**
 * Tests for Validation Middleware
 */

import { describe, it, expect, beforeEach, vi, type Mock } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validateRequest, paginationSchema, callIdParamSchema } from '../validation.middleware';

describe('Validation Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRequest = {
      body: {},
      query: {},
      params: {},
    };
    mockResponse = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    mockNext = vi.fn();
  });

  describe('validateRequest - body validation', () => {
    const bodySchema = z.object({
      name: z.string().min(1),
      age: z.number().positive(),
    });

    it('should pass validation with valid body', async () => {
      mockRequest.body = { name: 'John', age: 30 };
      const middleware = validateRequest({ body: bodySchema });

      await middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockNext).toHaveBeenCalledWith();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should pass ZodError to error middleware with invalid body', async () => {
      mockRequest.body = { name: '', age: -5 };
      const middleware = validateRequest({ body: bodySchema });

      await middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockNext).toHaveBeenCalledWith(expect.any(z.ZodError));
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should transform body with valid data', async () => {
      mockRequest.body = { name: 'John', age: '30' };
      const bodySchemaWithCoercion = z.object({
        name: z.string(),
        age: z.coerce.number(),
      });
      const middleware = validateRequest({ body: bodySchemaWithCoercion });

      await middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.body.age).toBe(30);
      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('validateRequest - query validation', () => {
    const querySchema = z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
    });

    it('should pass validation with valid query', async () => {
      mockRequest.query = { page: '1', limit: '10' };
      const middleware = validateRequest({ query: querySchema });

      await middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should pass ZodError to error middleware with invalid query', async () => {
      mockRequest.query = { page: '-1' };
      const invalidQuerySchema = z.object({
        page: z.string().regex(/^\d+$/),
      });
      const middleware = validateRequest({ query: invalidQuerySchema });

      await middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockNext).toHaveBeenCalledWith(expect.any(z.ZodError));
      expect(mockResponse.status).not.toHaveBeenCalled();
    });
  });

  describe('validateRequest - params validation', () => {
    const paramsSchema = z.object({
      id: z.string().uuid(),
    });

    it('should pass validation with valid params', async () => {
      mockRequest.params = { id: '123e4567-e89b-12d3-a456-426614174000' };
      const middleware = validateRequest({ params: paramsSchema });

      await middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should pass ZodError to error middleware with invalid params', async () => {
      mockRequest.params = { id: 'invalid-id' };
      const middleware = validateRequest({ params: paramsSchema });

      await middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockNext).toHaveBeenCalledWith(expect.any(z.ZodError));
      expect(mockResponse.status).not.toHaveBeenCalled();
    });
  });

  describe('validateRequest - multiple validations', () => {
    it('should validate body, query, and params together', async () => {
      const bodySchema = z.object({ name: z.string() });
      const querySchema = z.object({ page: z.string() });
      const paramsSchema = z.object({ id: z.string() });

      mockRequest.body = { name: 'John' };
      mockRequest.query = { page: '1' };
      mockRequest.params = { id: '123' };

      const middleware = validateRequest({
        body: bodySchema,
        query: querySchema,
        params: paramsSchema,
      });

      await middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
    });

    it('should pass ZodError to error middleware if any validation fails', async () => {
      const bodySchema = z.object({ name: z.string() });
      const querySchema = z.object({ page: z.string() });

      mockRequest.body = { name: 'John' };
      mockRequest.query = {}; // Missing page

      const middleware = validateRequest({
        body: bodySchema,
        query: querySchema,
      });

      await middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockNext).toHaveBeenCalledWith(expect.any(z.ZodError));
      expect(mockResponse.status).not.toHaveBeenCalled();
    });
  });

  describe('validateRequest - error handling', () => {
    it('should call next with non-Zod errors', async () => {
      const bodySchema = z.object({ name: z.string() });
      const middleware = validateRequest({ body: bodySchema });

      // Simulate a non-Zod error by making parseAsync throw a different error
      const originalParseAsync = bodySchema.parseAsync;
      bodySchema.parseAsync = vi.fn().mockImplementation(() => {
        throw new Error('Non-Zod error');
      }) as typeof bodySchema.parseAsync;

      await middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
      expect(mockResponse.status).not.toHaveBeenCalled();

      // Restore
      bodySchema.parseAsync = originalParseAsync;
    });
  });

  describe('validateRequest - reusable schemas', () => {
    it('should validate pagination schema with defaults', async () => {
      const middleware = validateRequest({ query: paginationSchema });

      // Test with no query params (should use defaults)
      mockRequest.query = {};
      await middleware(mockRequest as Request, mockResponse as Response, mockNext);
      expect(mockNext).toHaveBeenCalled();
      expect(mockRequest.query.page).toBe(1);
      expect(mockRequest.query.pageSize).toBe(20);

      (mockNext as Mock).mockClear();

      // Test with valid params
      mockRequest.query = { page: '2', pageSize: '50' };
      await middleware(mockRequest as Request, mockResponse as Response, mockNext);
      expect(mockNext).toHaveBeenCalled();
      expect(mockRequest.query.page).toBe(2);
      expect(mockRequest.query.pageSize).toBe(50);
    });

    it('should validate callId param schema', async () => {
      const middleware = validateRequest({ params: callIdParamSchema });

      mockRequest.params = { callId: 'test-call-123' };
      await middleware(mockRequest as Request, mockResponse as Response, mockNext);
      expect(mockNext).toHaveBeenCalled();

      (mockNext as Mock).mockClear();

      mockRequest.params = { callId: '' };
      await middleware(mockRequest as Request, mockResponse as Response, mockNext);
      expect(mockNext).toHaveBeenCalledWith(expect.any(z.ZodError));
    });
  });
});

