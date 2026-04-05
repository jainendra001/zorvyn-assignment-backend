import { config } from './infrastructure/config';
import { logger } from './infrastructure/logging/logger';
import { createAppContainer } from './container';
import { createApp } from './app';
import { disconnectPrisma } from './infrastructure/persistence/prisma';

async function bootstrap(): Promise<void> {
  const container = createAppContainer();
  const app = createApp(container);

  const server = app.listen(config.port, () => {
    logger.info(`🚀 Server running on http://localhost:${config.port}`);
    logger.info(`📚 Swagger UI: http://localhost:${config.port}/api-docs`);
    logger.info(`🌍 Environment: ${config.env}`);
  });

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectPrisma();
      logger.info('Server shut down.');
      process.exit(0);
    });

    // Force shutdown after 10 seconds
    setTimeout(() => {
      logger.error('Forced shutdown after timeout.');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Rejection:', { reason });
  });

  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', { error: error.message, stack: error.stack });
    process.exit(1);
  });
}

bootstrap().catch((error) => {
  logger.error('Failed to start server:', { error: error.message });
  process.exit(1);
});
