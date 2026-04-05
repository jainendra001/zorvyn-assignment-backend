import { Router } from 'express';
import { AwilixContainer } from 'awilix';
import { asyncHandler, validate, authorize, createAuthenticateMiddleware } from '../middleware';
import { dashboardSummarySchema, categoryTotalsSchema, trendsSchema, recentActivitySchema } from '../validation/schemas';
import { DashboardController } from '../controllers/DashboardController';
import { RoleName } from '../../../domain/types';

export function createDashboardRoutes(container: AwilixContainer): Router {
  const router = Router();
  const controller = container.resolve<DashboardController>('dashboardController');
  const authenticate = createAuthenticateMiddleware(container.resolve('tokenProvider'));

  router.use(authenticate);

  // All users can see summary (scoped by role in service)
  router.get('/summary', validate(dashboardSummarySchema), asyncHandler(controller.getSummary));

  // Category totals and trends require ANALYST or ADMIN
  router.get('/category-totals', authorize(RoleName.ANALYST, RoleName.ADMIN), validate(categoryTotalsSchema), asyncHandler(controller.getCategoryTotals));
  router.get('/trends', authorize(RoleName.ANALYST, RoleName.ADMIN), validate(trendsSchema), asyncHandler(controller.getTrends));

  // Recent activity is available to all (scoped by role)
  router.get('/recent-activity', validate(recentActivitySchema), asyncHandler(controller.getRecentActivity));

  return router;
}
