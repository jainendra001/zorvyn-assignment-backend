import { Router } from 'express';
import { AwilixContainer } from 'awilix';
import { asyncHandler, validate, authorize, createAuthenticateMiddleware } from '../middleware';
import { listUsersSchema, updateUserSchema, updateUserStatusSchema, assignRolesSchema, userIdSchema } from '../validation/schemas';
import { UserController } from '../controllers/UserController';
import { RoleName } from '../../../domain/types';

export function createUserRoutes(container: AwilixContainer): Router {
  const router = Router();
  const controller = container.resolve<UserController>('userController');
  const authenticate = createAuthenticateMiddleware(container.resolve('tokenProvider'));

  // All user management routes require ADMIN
  router.use(authenticate);
  router.use(authorize(RoleName.ADMIN));

  router.get('/', validate(listUsersSchema), asyncHandler(controller.listUsers));
  router.get('/:id', validate(userIdSchema), asyncHandler(controller.getUserById));
  router.put('/:id', validate(updateUserSchema), asyncHandler(controller.updateUser));
  router.patch('/:id/status', validate(updateUserStatusSchema), asyncHandler(controller.updateUserStatus));
  router.put('/:id/roles', validate(assignRolesSchema), asyncHandler(controller.assignRoles));

  return router;
}
