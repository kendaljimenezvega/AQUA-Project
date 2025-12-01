/**
 * Role Middleware
 * Extracts role context from headers and provides authorization helpers
 */

import { Request, Response, NextFunction } from 'express';

export interface AuthenticatedRequest extends Request {
  userId?: string;
  roleId?: string;
  roleName?: string;
  permissions?: string[];
}

/**
 * Extract role context from headers
 * Sets userId, roleId, roleName, and permissions on request object
 */
export const extractRoleContext = (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void => {
  req.userId = req.headers['x-user-id'] as string;
  req.roleId = req.headers['x-role-id'] as string;
  req.roleName = req.headers['x-role-name'] as string;

  // Parse permissions if provided
  const permsHeader = req.headers['x-permissions'] as string;
  if (permsHeader) {
    try {
      req.permissions = JSON.parse(permsHeader);
    } catch {
      req.permissions = [];
    }
  }

  next();
};

/**
 * Middleware factory to require specific roles
 */
export const requireRole = (...allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.roleName) {
      res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Role information required' },
      });
      return;
    }

    if (!allowedRoles.includes(req.roleName)) {
      res.status(403).json({
        error: { code: 'FORBIDDEN', message: `Access denied for role: ${req.roleName}` },
      });
      return;
    }

    next();
  };
};

/**
 * Middleware factory to require specific permission
 */
export const requirePermission = (permission: string) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.permissions || !req.permissions.includes(permission)) {
      res.status(403).json({
        error: { code: 'FORBIDDEN', message: `Permission required: ${permission}` },
      });
      return;
    }

    next();
  };
};

