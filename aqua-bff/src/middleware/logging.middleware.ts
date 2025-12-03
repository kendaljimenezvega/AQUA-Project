/**
 * Request Logging Middleware
 * Logs incoming requests and completed responses with request ID
 */

import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export const requestLoggingMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const startTime = Date.now();

  // Log request
  logger.info({
    requestId: req.requestId,
    method: req.method,
    path: req.path,
    query: req.query,
    userAgent: req.headers['user-agent'],
    ip: req.ip,
  }, 'Incoming request');

  // Capture response
  const originalSend = res.send;
  res.send = function (body) {
    const duration = Date.now() - startTime;

    logger.info({
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
    }, 'Request completed');

    return originalSend.call(this, body);
  };

  next();
};

