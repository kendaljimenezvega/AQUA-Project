/**
 * Request ID Middleware
 * Generates and attaches request ID to requests for tracing
 */

import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

/**
 * Middleware to generate and attach request ID
 * If x-request-id header is present, uses it; otherwise generates a new UUID
 */
export const requestIdMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Use existing request ID if present, otherwise generate one
  const requestId = (req.headers['x-request-id'] as string) || uuidv4();

  // Set in request headers for downstream use
  req.headers['x-request-id'] = requestId;

  // Set in response headers for client tracking
  res.setHeader('x-request-id', requestId);

  next();
};

