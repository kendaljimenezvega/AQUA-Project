import { createApp } from './app';
import { loadConfig } from './config';
import { logger } from './utils/logger';

async function main(): Promise<void> {
  try {
    const config = loadConfig();
    const app = createApp();

    const server = app.listen(config.PORT, () => {
      logger.info(
        {
          port: config.PORT,
          environment: config.NODE_ENV,
          logLevel: config.LOG_LEVEL,
        },
        'AQUA BFF server started'
      );
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      logger.info('SIGTERM received, shutting down gracefully');
      server.close(() => {
        logger.info('Server closed');
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      logger.info('SIGINT received, shutting down gracefully');
      server.close(() => {
        logger.info('Server closed');
        process.exit(0);
      });
    });
  } catch (error) {
    logger.fatal({ err: error }, 'Failed to start server');
    process.exit(1);
  }
}

main();

