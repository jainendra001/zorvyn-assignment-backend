import { Router } from 'express';
import { AwilixContainer } from 'awilix';
import { createAuthRoutes } from './auth.routes';
import { createUserRoutes } from './user.routes';
import { createFinanceRoutes } from './finance.routes';
import { createDashboardRoutes } from './dashboard.routes';

export function createApiRouter(container: AwilixContainer): Router {
  const router = Router();

  router.use('/auth', createAuthRoutes(container));
  router.use('/users', createUserRoutes(container));
  router.use('/records', createFinanceRoutes(container));
  router.use('/dashboard', createDashboardRoutes(container));

  // Health check
  router.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Base route for /api/v1
  router.get('/', (_req, res) => {
    res.status(200).json({
      message: 'Finance API v1 is running.',
      docs: '/api-docs'
    });
  });

  return router;
}
