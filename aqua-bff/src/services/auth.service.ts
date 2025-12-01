/**
 * Auth Service
 * Handles mock authentication and role management
 */

import { jsonServerClient } from '../clients/json-server.client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import type { Session, RoleInfo, UserProfile } from '../types/auth.types';
import type { User } from '../types/api.types';

/**
 * Custom error for not found
 */
export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

/**
 * Custom error for forbidden access
 */
export class ForbiddenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ForbiddenError';
  }
}

/**
 * Get role description for display
 */
function getRoleDescription(roleName: string): string {
  const descriptions: Record<string, string> = {
    'Entity Administrator': 'Manage teams, agents, and company settings',
    'Super Admin': 'Platform-level administration (disabled)',
    'Quality Control': 'Review calls, add feedback, override scores',
    'Customer Support Agent': 'View own calls and feedback',
    Supervisor: 'View team statistics and reports',
    Viewer: 'View charts and aggregated data only',
  };

  return descriptions[roleName] || 'Standard user access';
}

/**
 * Auth Service
 */
class AuthService {
  /**
   * Get available roles from JSON Server
   */
  async getAvailableRoles(): Promise<RoleInfo[]> {
    try {
      const roles = await jsonServerClient.getRoles();
      return roles.map((role) => ({
        id: role.id,
        name: role.name,
        permissions: role.permissions,
        description: getRoleDescription(role.name),
        isDisabled: role.name === 'Super Admin', // SuperAdmin out of scope
      }));
    } catch (error) {
      logger.error({ err: error }, 'Failed to get available roles');
      throw new Error('Failed to retrieve roles');
    }
  }

  /**
   * Select a role (mock login)
   * Validates role exists and creates a mock session
   */
  async selectRole(roleId: string, userId?: string): Promise<Session> {
    try {
      // Validate role exists
      const roles = await jsonServerClient.getRoles();
      const role = roles.find((r) => r.id === roleId);

      if (!role) {
        throw new NotFoundError(`Role not found: ${roleId}`);
      }

      if (role.name === 'Super Admin') {
        throw new ForbiddenError('Super Admin role is not available for this hackathon');
      }

      // Get or create user context
      let user: User | null = null;
      if (userId) {
        try {
          const users = await jsonServerClient.getUsers();
          user = users.find((u) => u.id === userId) || null;
        } catch (error) {
          logger.warn({ err: error, userId }, 'Failed to fetch user, using default');
        }
      }

      // Default user if not specified or not found
      if (!user) {
        user = {
          id: '1',
          name: 'Demo',
          lastName: 'User',
          roleId: parseInt(roleId, 10) || 0,
        };
      }

      // Create mock session
      return {
        sessionId: uuidv4(),
        userId: user.id,
        user: {
          id: user.id,
          name: user.name,
          lastName: user.lastName,
        },
        role: {
          id: role.id,
          name: role.name,
          permissions: role.permissions,
        },
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
      };
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof ForbiddenError) {
        throw error;
      }
      logger.error({ err: error, roleId, userId }, 'Failed to select role');
      throw new Error('Failed to create session');
    }
  }

  /**
   * Get user profile based on userId and roleId
   */
  async getProfile(userId: string, roleId: string): Promise<UserProfile> {
    try {
      // Try to get profile from JSON Server
      const profiles = await jsonServerClient.getProfiles();
      const profile = profiles.find((p) => p.idUser.toString() === userId);

      if (profile) {
        return {
          id: profile.user.id.toString(),
          name: profile.user.name,
          lastName: profile.user.lastName,
          role: {
            id: profile.role.id,
            name: profile.role.name,
            permissions: profile.role.permissions,
          },
        };
      }

      // Fallback: get role and create default profile
      const roles = await jsonServerClient.getRoles();
      const role = roles.find((r) => r.id === roleId);

      // Try to get user
      let user: User | null = null;
      try {
        const users = await jsonServerClient.getUsers();
        user = users.find((u) => u.id === userId) || null;
      } catch (error) {
        logger.warn({ err: error, userId }, 'Failed to fetch user');
      }

      return {
        id: userId,
        name: user?.name || 'Demo',
        lastName: user?.lastName || 'User',
        role: role
          ? {
              id: role.id,
              name: role.name,
              permissions: role.permissions,
            }
          : {
              id: roleId,
              name: 'Unknown',
              permissions: [],
            },
      };
    } catch (error) {
      logger.error({ err: error, userId, roleId }, 'Failed to get profile');
      throw new Error('Failed to retrieve profile');
    }
  }

  /**
   * Get all users (for admin)
   */
  async getUsers(): Promise<User[]> {
    try {
      return await jsonServerClient.getUsers();
    } catch (error) {
      logger.error({ err: error }, 'Failed to get users');
      throw new Error('Failed to retrieve users');
    }
  }
}

export const authService = new AuthService();

