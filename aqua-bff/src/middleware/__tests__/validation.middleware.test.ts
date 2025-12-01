/**
 * Tests for Validation Middleware
 */

import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validateRequest } from '../validation.middleware';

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
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  describe('validateRequest - body validation', () => {
    const bodySchema = z.object({
      name: z.string().min(1),
      age: z.number().positive(),
    });

    it('should pass validation with valid body', () => {
      mockRequest.body = { name: 'John', age: 30 };
      const middleware = validateRequest({ body: bodySchema });

      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockNext).toHaveBeenCalledWith();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should return 400 with invalid body', () => {
      mockRequest.body = { name: '', age: -5 };
      const middleware = validateRequest({ body: bodySchema });

      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid request data' },
        details: expect.any(Array),
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should transform body with valid data', () => {
      mockRequest.body = { name: 'John', age: '30' };
      const bodySchemaWithCoercion = z.object({
        name: z.string(),
        age: z.coerce.number(),
      });
      const middleware = validateRequest({ body: bodySchemaWithCoercion });

      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.body.age).toBe(30);
      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('validateRequest - query validation', () => {
    const querySchema = z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
    });

    it('should pass validation with valid query', () => {
      mockRequest.query = { page: '1', limit: '10' };
      const middleware = validateRequest({ query: querySchema });

      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should return 400 with invalid query', () => {
      mockRequest.query = { page: '-1' };
      const querySchema = z.object({
        page: z.string().regex(/^\d+$/),
      });
      const middleware = validateRequest({ query: querySchema });

      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('validateRequest - params validation', () => {
    const paramsSchema = z.object({
      id: z.string().uuid(),
    });

    it('should pass validation with valid params', () => {
      mockRequest.params = { id: '123e4567-e89b-12d3-a456-426614174000' };
      const middleware = validateRequest({ params: paramsSchema });

      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should return 400 with invalid params', () => {
      mockRequest.params = { id: 'invalid-id' };
      const middleware = validateRequest({ params: paramsSchema });

      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('validateRequest - multiple validations', () => {
    it('should validate body, query, and params together', () => {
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

      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
    });

    it('should fail if any validation fails', () => {
      const bodySchema = z.object({ name: z.string() });
      const querySchema = z.object({ page: z.string() });

      mockRequest.body = { name: 'John' };
      mockRequest.query = {}; // Missing page

      const middleware = validateRequest({
        body: bodySchema,
        query: querySchema,
      });

      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('validateRequest - error handling', () => {
    it('should call next with non-Zod errors', () => {
      const bodySchema = z.object({ name: z.string() });
      const middleware = validateRequest({ body: bodySchema });

      // Simulate a non-Zod error by making parse throw a different error
      const originalParse = bodySchema.parse;
      bodySchema.parse = jest.fn().mockImplementation(() => {
        throw new Error('Non-Zod error');
      });

      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
      expect(mockResponse.status).not.toHaveBeenCalled();

      // Restore
      bodySchema.parse = originalParse;
    });
  });
});

