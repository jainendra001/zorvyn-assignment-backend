import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import hpp from 'hpp';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { AwilixContainer } from 'awilix';

import { config } from './infrastructure/config';
import { requestId } from './infrastructure/web/middleware';
import { errorHandler } from './infrastructure/web/errors/errorHandler';
import { createApiRouter } from './infrastructure/web/routes';
import { swaggerSpec } from './infrastructure/docs/swagger';
import { logger } from './infrastructure/logging/logger';

export function createApp(container: AwilixContainer): express.Application {
  const app = express();
  
  // Required for express-rate-limit to work behind Render's proxy
  app.set('trust proxy', 1);

  // ─── Security Middleware ───
  app.use(helmet());
  app.use(cors());
  app.use(hpp());

  // ─── Request Processing ───
  app.use(compression());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(requestId);

  // ─── Logging ───
  if (config.env !== 'test') {
    app.use(morgan('short', {
      stream: { write: (message: string) => logger.info(message.trim()) },
    }));
  }

  // ─── Rate Limiting ───
  app.use('/api/', rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      type: 'https://api.finance-app.com/errors/rate-limit',
      title: 'Too Many Requests',
      status: 429,
      detail: 'Rate limit exceeded. Please try again later.',
    },
  }));

  // ─── Swagger UI ───
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    explorer: true,
    customSiteTitle: 'Finance API Docs',
  }));

  // ─── API Routes ───
  app.use('/api/v1', createApiRouter(container));

  // ─── 404 Handler ───
  app.use((_req, res) => {
    res.status(404).type('application/problem+json').json({
      type: 'https://api.finance-app.com/errors/not-found',
      title: 'Not Found',
      status: 404,
      detail: 'The requested resource was not found.',
    });
  });

  // ─── Global Error Handler ───
  app.use(errorHandler);

  return app;
}
