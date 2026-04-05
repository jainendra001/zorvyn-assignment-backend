import { Router } from 'express';
import { AwilixContainer } from 'awilix';
import { asyncHandler, validate, authorize, createAuthenticateMiddleware } from '../middleware';
import { createRecordSchema, updateRecordSchema, listRecordsSchema, recordIdSchema } from '../validation/schemas';
import { FinanceController } from '../controllers/FinanceController';
import { RoleName } from '../../../domain/types';

export function createFinanceRoutes(container: AwilixContainer): Router {
  const router = Router();
  const controller = container.resolve<FinanceController>('financeController');
  const authenticate = createAuthenticateMiddleware(container.resolve('tokenProvider'));

  router.use(authenticate);

  // All authenticated users can view (data scoping is in the service layer)
  router.get('/', validate(listRecordsSchema), asyncHandler(controller.listRecords));
  router.get('/:id', validate(recordIdSchema), asyncHandler(controller.getRecord));

  // Only ADMIN can mutate
  router.post('/', authorize(RoleName.ADMIN), validate(createRecordSchema), asyncHandler(controller.createRecord));
  router.put('/:id', authorize(RoleName.ADMIN), validate(updateRecordSchema), asyncHandler(controller.updateRecord));
  router.delete('/:id', authorize(RoleName.ADMIN), validate(recordIdSchema), asyncHandler(controller.deleteRecord));

  return router;
}
