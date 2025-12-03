/**
 * Request ID Middleware
 * Generates and attaches request ID to requests for tracing
 */

import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

// Extend Express Request type
declare module 'express-serve-static-core' {
  interface Request {
    requestId: string;
  }
}

export const requestIdMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Get from header or generate new
  const requestId = (req.headers['x-request-id'] as string) || uuidv4();

  // Attach to request for use in handlers
  req.requestId = requestId;

  // Add to response headers
  res.setHeader('x-request-id', requestId);

  next();
};

