/**
 * Tests for Auth Routes
 */

import { describe, it, expect, beforeEach, vi, type MockedFunction } from 'vitest';
import request from 'supertest';
import { createApp } from '../../app';
import { authService, NotFoundError, ForbiddenError } from '../../services/auth.service';
import type { Session, RoleInfo, UserProfile } from '../../types/auth.types';

// Mock the auth service
vi.mock('../../services/auth.service', () => ({
  authService: {
    getAvailableRoles: vi.fn(),
    selectRole: vi.fn(),
    getProfile: vi.fn(),
    getUsers: vi.fn(),
  },
  NotFoundError: class NotFoundError extends Error {
    constructor(message: string) {
      super(message);
      this.name = 'NotFoundError';
    }
  },
  ForbiddenError: class ForbiddenError extends Error {
    constructor(message: string) {
      super(message);
      this.name = 'ForbiddenError';
    }
  },
}));

const mockAuthService = authService as {
  getAvailableRoles: MockedFunction<typeof authService.getAvailableRoles>;
  selectRole: MockedFunction<typeof authService.selectRole>;
  getProfile: MockedFunction<typeof authService.getProfile>;
  getUsers: MockedFunction<typeof authService.getUsers>;
};

describe('Auth Routes', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/v1/auth/roles', () => {
    const mockRoles: RoleInfo[] = [
      {
        id: '1',
        name: 'Entity Administrator',
        permissions: ['manage_teams'],
        description: 'Manage teams, agents, and company settings',
        isDisabled: false,
      },
      {
        id: '2',
        name: 'Quality Control',
        permissions: ['review_calls'],
        description: 'Review calls, add feedback',
        isDisabled: false,
      },
    ];

    it('should return available roles successfully', async () => {
      mockAuthService.getAvailableRoles.mockResolvedValue(mockRoles);

      const response = await request(app)
        .get('/api/v1/auth/roles')
        .expect(200);

      expect(response.body).toEqual({
        data: mockRoles,
        meta: { count: 2 },
      });
      expect(mockAuthService.getAvailableRoles).toHaveBeenCalledTimes(1);
    });

    it('should handle service errors', async () => {
      mockAuthService.getAvailableRoles.mockRejectedValue(new Error('Service error'));

      const response = await request(app)
        .get('/api/v1/auth/roles')
        .expect(500);

      expect(response.body.error.code).toBe('ROLES_FETCH_FAILED');
      expect(response.body.error.message).toBe('Failed to retrieve roles');
    });
  });

  describe('POST /api/v1/auth/select-role', () => {
    const mockSession: Session = {
      sessionId: 'session-123',
      userId: '1',
      user: {
        id: '1',
        name: 'John',
        lastName: 'Doe',
      },
      role: {
        id: '1',
        name: 'Entity Administrator',
        permissions: ['manage_teams'],
      },
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };

    it('should create session successfully with roleId and userId', async () => {
      mockAuthService.selectRole.mockResolvedValue(mockSession);

      const response = await request(app)
        .post('/api/v1/auth/select-role')
        .send({ roleId: '1', userId: '1' })
        .expect(200);

      expect(response.body).toEqual({ data: mockSession });
      expect(mockAuthService.selectRole).toHaveBeenCalledWith('1', '1');
    });

    it('should create session successfully with roleId only', async () => {
      mockAuthService.selectRole.mockResolvedValue(mockSession);

      const response = await request(app)
        .post('/api/v1/auth/select-role')
        .send({ roleId: '1' })
        .expect(200);

      expect(response.body).toEqual({ data: mockSession });
      expect(mockAuthService.selectRole).toHaveBeenCalledWith('1', undefined);
    });

    it('should return 404 when role is not found', async () => {
      mockAuthService.selectRole.mockRejectedValue(new NotFoundError('Role not found: 999'));

      const response = await request(app)
        .post('/api/v1/auth/select-role')
        .send({ roleId: '999' })
        .expect(404);

      expect(response.body.error.code).toBe('NOT_FOUND');
      expect(response.body.error.message).toContain('999');
    });

    it('should return 403 when selecting Super Admin role', async () => {
      mockAuthService.selectRole.mockRejectedValue(
        new ForbiddenError('Super Admin role is not available for this hackathon')
      );

      const response = await request(app)
        .post('/api/v1/auth/select-role')
        .send({ roleId: '2' })
        .expect(403);

      expect(response.body.error.code).toBe('FORBIDDEN');
      expect(response.body.error.message).toContain('Super Admin');
    });

    it('should return 400 when roleId is missing', async () => {
      const response = await request(app)
        .post('/api/v1/auth/select-role')
        .send({ userId: '1' })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details).toBeDefined();
    });

    it('should return 400 when roleId is empty', async () => {
      const response = await request(app)
        .post('/api/v1/auth/select-role')
        .send({ roleId: '' })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should handle service errors', async () => {
      mockAuthService.selectRole.mockRejectedValue(new Error('Internal error'));

      const response = await request(app)
        .post('/api/v1/auth/select-role')
        .send({ roleId: '1' })
        .expect(500);

      expect(response.body.error.code).toBe('ROLE_SELECT_FAILED');
    });
  });

  describe('GET /api/v1/profile', () => {
    const mockProfile: UserProfile = {
      id: '1',
      name: 'John',
      lastName: 'Doe',
      role: {
        id: '1',
        name: 'Entity Administrator',
        permissions: ['manage_teams'],
      },
    };

    it('should return profile successfully with headers', async () => {
      mockAuthService.getProfile.mockResolvedValue(mockProfile);

      const response = await request(app)
        .get('/api/v1/profile')
        .set('x-user-id', '1')
        .set('x-role-id', '1')
        .expect(200);

      expect(response.body).toEqual({ data: mockProfile });
      expect(mockAuthService.getProfile).toHaveBeenCalledWith('1', '1');
    });

    it('should return 401 when x-user-id is missing', async () => {
      const response = await request(app)
        .get('/api/v1/profile')
        .set('x-role-id', '1')
        .expect(401);

      expect(response.body.error.code).toBe('UNAUTHORIZED');
      expect(response.body.error.message).toContain('Missing user or role information');
    });

    it('should return 401 when x-role-id is missing', async () => {
      const response = await request(app)
        .get('/api/v1/profile')
        .set('x-user-id', '1')
        .expect(401);

      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });

    it('should return 401 when both headers are missing', async () => {
      const response = await request(app)
        .get('/api/v1/profile')
        .expect(401);

      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });

    it('should handle service errors', async () => {
      mockAuthService.getProfile.mockRejectedValue(new Error('Service error'));

      const response = await request(app)
        .get('/api/v1/profile')
        .set('x-user-id', '1')
        .set('x-role-id', '1')
        .expect(500);

      expect(response.body.error.code).toBe('PROFILE_FETCH_FAILED');
    });
  });

  describe('GET /api/v1/users', () => {
    const mockUsers = [
      {
        id: '1',
        name: 'John',
        lastName: 'Doe',
        roleId: 1,
      },
      {
        id: '2',
        name: 'Jane',
        lastName: 'Smith',
        roleId: 2,
      },
    ];

    it('should return all users successfully', async () => {
      mockAuthService.getUsers.mockResolvedValue(mockUsers as any);

      const response = await request(app)
        .get('/api/v1/users')
        .expect(200);

      expect(response.body).toEqual({
        data: mockUsers,
        meta: { count: 2 },
      });
      expect(mockAuthService.getUsers).toHaveBeenCalledTimes(1);
    });

    it('should handle service errors', async () => {
      mockAuthService.getUsers.mockRejectedValue(new Error('Service error'));

      const response = await request(app)
        .get('/api/v1/users')
        .expect(500);

      expect(response.body.error.code).toBe('USERS_FETCH_FAILED');
      expect(response.body.error.message).toBe('Failed to retrieve users');
    });
  });
});





