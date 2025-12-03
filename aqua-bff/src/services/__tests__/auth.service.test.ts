/**
 * Tests for Auth Service
 */

import { describe, it, expect, beforeEach, vi, type MockedFunction } from 'vitest';
import { authService, NotFoundError, ForbiddenError } from '../auth.service';
import { jsonServerClient } from '../../clients/json-server.client';
import type { Role, User, Profile } from '../../types/api.types';

// Mock the JSON Server client
vi.mock('../../clients/json-server.client', () => ({
  jsonServerClient: {
    getRoles: vi.fn(),
    getUsers: vi.fn(),
    getProfiles: vi.fn(),
  },
}));

const mockJsonServerClient = jsonServerClient as {
  getRoles: MockedFunction<typeof jsonServerClient.getRoles>;
  getUsers: MockedFunction<typeof jsonServerClient.getUsers>;
  getProfiles: MockedFunction<typeof jsonServerClient.getProfiles>;
};

describe('Auth Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAvailableRoles', () => {
    const mockRoles: Role[] = [
      {
        id: '1',
        name: 'Entity Administrator',
        permissions: ['manage_teams', 'manage_agents'],
      },
      {
        id: '2',
        name: 'Super Admin',
        permissions: ['all'],
      },
      {
        id: '3',
        name: 'Quality Control',
        permissions: ['review_calls', 'override_scores'],
      },
    ];

    it('should return available roles with descriptions', async () => {
      mockJsonServerClient.getRoles.mockResolvedValue(mockRoles);

      const result = await authService.getAvailableRoles();

      expect(result).toHaveLength(3);
      expect(result[0]).toMatchObject({
        id: '1',
        name: 'Entity Administrator',
        permissions: ['manage_teams', 'manage_agents'],
        description: 'Manage teams, agents, and company settings',
        isDisabled: false,
      });
      expect(result[1].isDisabled).toBe(true); // Super Admin should be disabled
      expect(mockJsonServerClient.getRoles).toHaveBeenCalledTimes(1);
    });

    it('should handle errors when fetching roles', async () => {
      mockJsonServerClient.getRoles.mockRejectedValue(new Error('API error'));

      await expect(authService.getAvailableRoles()).rejects.toThrow('Failed to retrieve roles');
    });
  });

  describe('selectRole', () => {
    const mockRoles: Role[] = [
      {
        id: '1',
        name: 'Entity Administrator',
        permissions: ['manage_teams'],
      },
      {
        id: '2',
        name: 'Super Admin',
        permissions: ['all'],
      },
    ];

    const mockUser: User = {
      id: '1',
      name: 'John',
      lastName: 'Doe',
      roleId: 1,
    };

    it('should create session with valid role and user', async () => {
      mockJsonServerClient.getRoles.mockResolvedValue(mockRoles);
      mockJsonServerClient.getUsers.mockResolvedValue([mockUser]);

      const session = await authService.selectRole('1', '1');

      expect(session).toMatchObject({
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
      });
      expect(session.sessionId).toBeDefined();
      expect(session.expiresAt).toBeDefined();
      expect(new Date(session.expiresAt).getTime()).toBeGreaterThan(Date.now());
    });

    it('should create session with default user when userId not provided', async () => {
      mockJsonServerClient.getRoles.mockResolvedValue(mockRoles);

      const session = await authService.selectRole('1');

      expect(session.user).toMatchObject({
        id: '1',
        name: 'Demo',
        lastName: 'User',
      });
      expect(session.role.id).toBe('1');
    });

    it('should create session with default user when userId not found', async () => {
      mockJsonServerClient.getRoles.mockResolvedValue(mockRoles);
      mockJsonServerClient.getUsers.mockResolvedValue([]);

      const session = await authService.selectRole('1', '999');

      expect(session.user).toMatchObject({
        id: '1',
        name: 'Demo',
        lastName: 'User',
      });
    });

    it('should throw NotFoundError when role does not exist', async () => {
      mockJsonServerClient.getRoles.mockResolvedValue(mockRoles);

      await expect(authService.selectRole('999')).rejects.toThrow(NotFoundError);
      await expect(authService.selectRole('999')).rejects.toThrow('Role not found: 999');
    });

    it('should throw ForbiddenError when selecting Super Admin role', async () => {
      mockJsonServerClient.getRoles.mockResolvedValue(mockRoles);

      await expect(authService.selectRole('2')).rejects.toThrow(ForbiddenError);
      await expect(authService.selectRole('2')).rejects.toThrow(
        'Super Admin role is not available for this hackathon'
      );
    });

    it('should handle errors when fetching users', async () => {
      mockJsonServerClient.getRoles.mockResolvedValue(mockRoles);
      mockJsonServerClient.getUsers.mockRejectedValue(new Error('API error'));

      // Should still work with default user
      const session = await authService.selectRole('1', '1');
      expect(session.user.name).toBe('Demo');
    });
  });

  describe('getProfile', () => {
    const mockProfiles: Profile[] = [
      {
        id: '1',
        idUser: 1,
        user: {
          id: '1',
          name: 'John',
          lastName: 'Doe',
          roleId: 1,
        },
        role: {
          id: '1',
          name: 'Entity Administrator',
          permissions: ['manage_teams'],
        },
      },
    ];

    const mockRoles: Role[] = [
      {
        id: '1',
        name: 'Entity Administrator',
        permissions: ['manage_teams'],
      },
    ];

    it('should return profile when found', async () => {
      mockJsonServerClient.getProfiles.mockResolvedValue(mockProfiles);

      const profile = await authService.getProfile('1', '1');

      expect(profile).toMatchObject({
        id: '1',
        name: 'John',
        lastName: 'Doe',
        role: {
          id: '1',
          name: 'Entity Administrator',
          permissions: ['manage_teams'],
        },
      });
    });

    it('should return default profile when not found', async () => {
      mockJsonServerClient.getProfiles.mockResolvedValue([]);
      mockJsonServerClient.getRoles.mockResolvedValue(mockRoles);

      const profile = await authService.getProfile('999', '1');

      expect(profile).toMatchObject({
        id: '999',
        name: 'Demo',
        lastName: 'User',
        role: {
          id: '1',
          name: 'Entity Administrator',
          permissions: ['manage_teams'],
        },
      });
    });

    it('should handle missing role gracefully', async () => {
      mockJsonServerClient.getProfiles.mockResolvedValue([]);
      mockJsonServerClient.getRoles.mockResolvedValue([]);

      const profile = await authService.getProfile('999', '999');

      expect(profile.role).toMatchObject({
        id: '999',
        name: 'Unknown',
        permissions: [],
      });
    });

    it('should handle errors when fetching profile', async () => {
      mockJsonServerClient.getProfiles.mockRejectedValue(new Error('API error'));
      mockJsonServerClient.getRoles.mockResolvedValue(mockRoles);

      await expect(authService.getProfile('1', '1')).rejects.toThrow('Failed to retrieve profile');
    });
  });

  describe('getUsers', () => {
    const mockUsers: User[] = [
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

    it('should return all users', async () => {
      mockJsonServerClient.getUsers.mockResolvedValue(mockUsers);

      const users = await authService.getUsers();

      expect(users).toEqual(mockUsers);
      expect(mockJsonServerClient.getUsers).toHaveBeenCalledTimes(1);
    });

    it('should handle errors when fetching users', async () => {
      mockJsonServerClient.getUsers.mockRejectedValue(new Error('API error'));

      await expect(authService.getUsers()).rejects.toThrow('Failed to retrieve users');
    });
  });
});





