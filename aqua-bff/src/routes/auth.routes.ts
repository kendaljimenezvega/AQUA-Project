/**
 * Auth Routes
 * BFF endpoints for mock authentication and role management
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { authService, NotFoundError, ForbiddenError } from '../services/auth.service';
import { validateRequest } from '../middleware/validation.middleware';
import { selectRoleSchema } from '../schemas/auth.schema';
import { extractRoleContext, AuthenticatedRequest } from '../middleware/role.middleware';
import { logger } from '../utils/logger';

const router = Router();

/**
 * GET /api/v1/auth/roles
 * Get available roles from JSON Server
 */
router.get('/api/v1/auth/roles', async (_req: Request, res: Response): Promise<void> => {
  try {
    const roles = await authService.getAvailableRoles();
    res.json({
      data: roles,
      meta: { count: roles.length },
    });
  } catch (error) {
    logger.error({ err: error }, 'Failed to get available roles');
    res.status(500).json({
      error: { code: 'ROLES_FETCH_FAILED', message: 'Failed to retrieve roles' },
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * POST /api/v1/auth/select-role
 * Mock "login" - validates role exists and returns session info
 */
router.post(
  '/api/v1/auth/select-role',
  validateRequest({ body: selectRoleSchema }),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { roleId, userId } = req.body;
      const session = await authService.selectRole(roleId, userId);
      res.json({ data: session });
    } catch (error) {
      if (error instanceof NotFoundError) {
        res.status(404).json({
          error: { code: 'NOT_FOUND', message: error.message },
        });
        return;
      }

      if (error instanceof ForbiddenError) {
        res.status(403).json({
          error: { code: 'FORBIDDEN', message: error.message },
        });
        return;
      }

      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: 'Invalid request data' },
          details: error.errors,
        });
        return;
      }

      logger.error({ err: error }, 'Failed to select role');
      res.status(500).json({
        error: { code: 'ROLE_SELECT_FAILED', message: 'Failed to create session' },
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

/**
 * GET /api/v1/profile
 * Returns user profile based on x-user-id and x-role-id headers
 */
router.get(
  '/api/v1/profile',
  extractRoleContext,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const userId = req.userId;
      const roleId = req.roleId;

      if (!userId || !roleId) {
        res.status(401).json({
          error: { code: 'UNAUTHORIZED', message: 'Missing user or role information' },
        });
        return;
      }

      const profile = await authService.getProfile(userId, roleId);
      res.json({ data: profile });
    } catch (error) {
      logger.error({ err: error }, 'Failed to get profile');
      res.status(500).json({
        error: { code: 'PROFILE_FETCH_FAILED', message: 'Failed to retrieve profile' },
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

/**
 * GET /api/v1/users
 * List all users (for admin)
 */
router.get('/api/v1/users', async (_req: Request, res: Response): Promise<void> => {
  try {
    const users = await authService.getUsers();
    res.json({
      data: users,
      meta: { count: users.length },
    });
  } catch (error) {
    logger.error({ err: error }, 'Failed to get users');
    res.status(500).json({
      error: { code: 'USERS_FETCH_FAILED', message: 'Failed to retrieve users' },
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;

