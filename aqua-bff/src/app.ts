import express, { Express } from 'express';
import cors from 'cors';
import pinoHttp from 'pino-http';
import { logger } from './utils/logger';
import healthRoutes from './routes/health.routes';
import referenceRoutes from './routes/reference.routes';
import callsRoutes from './routes/calls.routes';
import uploadsRoutes from './routes/uploads.routes';
import authRoutes from './routes/auth.routes';
import statisticsRoutes from './routes/statistics.routes';
import adminRoutes from './routes/admin.routes';
import { extractRoleContext } from './middleware/role.middleware';

export function createApp(): Express {
  const app = express();

  // CORS middleware - allow all origins for hackathon
  app.use(cors());

  // Body parser middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Role context extraction middleware (extracts x-user-id, x-role-id, etc.)
  app.use(extractRoleContext);

  // HTTP logging middleware
  app.use(
    pinoHttp({
      logger,
      autoLogging: {
        ignore: (req) => req.url === '/health',
      },
    })
  );

  // Routes
  app.use('/', healthRoutes);
  app.use('/', referenceRoutes);
  app.use('/', callsRoutes);
  app.use('/', uploadsRoutes);
  app.use('/', authRoutes);
  app.use('/', statisticsRoutes);
  app.use('/', adminRoutes);

  // 404 handler
  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Error handler
  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    logger.error({ err }, 'Unhandled error');
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

