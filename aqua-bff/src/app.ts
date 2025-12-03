import express, { Express } from 'express';
import cors from 'cors';
import { requestIdMiddleware } from './middleware/request-id.middleware';
import { requestLoggingMiddleware } from './middleware/logging.middleware';
import { extractRoleContext } from './middleware/role.middleware';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';

// Routes
import healthRoutes from './routes/health.routes';
import authRoutes from './routes/auth.routes';
import callsRoutes from './routes/calls.routes';
import uploadsRoutes from './routes/uploads.routes';
import referenceRoutes from './routes/reference.routes';
import statisticsRoutes from './routes/statistics.routes';
import adminRoutes from './routes/admin.routes';

export function createApp(): Express {
  const app = express();

  // ============ MIDDLEWARE (order matters!) ============

  // 1. Request ID (first - used by logging)
  app.use(requestIdMiddleware);

  // 2. Request logging
  app.use(requestLoggingMiddleware);

  // 3. CORS
  app.use(cors());

  // 4. Body parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // 5. Role context extraction
  app.use(extractRoleContext);

  // ============ ROUTES ============

  app.use('/', healthRoutes);
  app.use('/', referenceRoutes);
  app.use('/', callsRoutes);
  app.use('/', uploadsRoutes);
  app.use('/', authRoutes);
  app.use('/', statisticsRoutes);
  app.use('/', adminRoutes);

  // ============ ERROR HANDLING (must be last) ============

  // 404 for unknown routes
  app.use(notFoundHandler);

  // Global error handler
  app.use(errorHandler);

  return app;
}

