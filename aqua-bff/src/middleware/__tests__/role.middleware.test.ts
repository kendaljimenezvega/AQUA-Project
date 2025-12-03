/**
 * Tests for Role Middleware
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Response, NextFunction } from 'express';
import {
  extractRoleContext,
  requireRole,
  requirePermission,
  AuthenticatedRequest,
} from '../role.middleware';

describe('Role Middleware', () => {
  let mockRequest: Partial<AuthenticatedRequest>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRequest = {
      headers: {},
    };
    mockResponse = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    mockNext = vi.fn();
  });

  describe('extractRoleContext', () => {
    it('should extract user and role information from headers', () => {
      mockRequest.headers = {
        'x-user-id': 'user-123',
        'x-role-id': 'role-456',
        'x-role-name': 'Entity Administrator',
        'x-permissions': JSON.stringify(['manage_teams', 'manage_agents']),
      };

      extractRoleContext(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.userId).toBe('user-123');
      expect(mockRequest.roleId).toBe('role-456');
      expect(mockRequest.roleName).toBe('Entity Administrator');
      expect(mockRequest.permissions).toEqual(['manage_teams', 'manage_agents']);
      expect(mockNext).toHaveBeenCalledTimes(1);
    });

    it('should handle missing headers gracefully', () => {
      mockRequest.headers = {};

      extractRoleContext(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.userId).toBeUndefined();
      expect(mockRequest.roleId).toBeUndefined();
      expect(mockRequest.roleName).toBeUndefined();
      expect(mockRequest.permissions).toBeUndefined();
      expect(mockNext).toHaveBeenCalledTimes(1);
    });

    it('should handle invalid JSON in permissions header', () => {
      mockRequest.headers = {
        'x-permissions': 'invalid-json',
      };

      extractRoleContext(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.permissions).toEqual([]);
      expect(mockNext).toHaveBeenCalledTimes(1);
    });

    it('should handle missing permissions header', () => {
      mockRequest.headers = {
        'x-user-id': 'user-123',
        'x-role-id': 'role-456',
      };

      extractRoleContext(
        mockRequest as AuthenticatedRequest,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.permissions).toBeUndefined();
      expect(mockNext).toHaveBeenCalledTimes(1);
    });
  });

  describe('requireRole', () => {
    it('should allow access when role matches', () => {
      mockRequest.roleName = 'Entity Administrator';
      const middleware = requireRole('Entity Administrator', 'Quality Control');

      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should deny access when role does not match', () => {
      mockRequest.roleName = 'Viewer';
      const middleware = requireRole('Entity Administrator', 'Quality Control');

      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: { code: 'FORBIDDEN', message: 'Access denied for role: Viewer' },
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should return 401 when roleName is missing', () => {
      mockRequest.roleName = undefined;
      const middleware = requireRole('Entity Administrator');

      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: { code: 'UNAUTHORIZED', message: 'Role information required' },
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should allow access when role is in allowed list', () => {
      mockRequest.roleName = 'Quality Control';
      const middleware = requireRole('Entity Administrator', 'Quality Control', 'Supervisor');

      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
    });
  });

  describe('requirePermission', () => {
    it('should allow access when permission exists', () => {
      mockRequest.permissions = ['manage_teams', 'manage_agents', 'review_calls'];
      const middleware = requirePermission('manage_teams');

      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should deny access when permission does not exist', () => {
      mockRequest.permissions = ['manage_teams', 'manage_agents'];
      const middleware = requirePermission('delete_users');

      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: { code: 'FORBIDDEN', message: 'Permission required: delete_users' },
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should deny access when permissions array is empty', () => {
      mockRequest.permissions = [];
      const middleware = requirePermission('manage_teams');

      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should deny access when permissions is undefined', () => {
      mockRequest.permissions = undefined;
      const middleware = requirePermission('manage_teams');

      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: { code: 'FORBIDDEN', message: 'Permission required: manage_teams' },
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });
});

