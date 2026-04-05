import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import {
  DomainError,
  NotFoundError,
  ConflictError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  BusinessRuleError,
  InactiveUserError,
} from '../../../domain/errors';
import { logger } from '../../logging/logger';

interface ProblemDetail {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  timestamp: string;
  requestId?: string;
  [key: string]: any;
}

function mapDomainErrorToStatus(error: DomainError): { status: number; title: string; type: string } {
  if (error instanceof NotFoundError) return { status: 404, title: 'Resource Not Found', type: 'not-found' };
  if (error instanceof ConflictError) return { status: 409, title: 'Conflict', type: 'conflict' };
  if (error instanceof ValidationError) return { status: 400, title: 'Validation Failed', type: 'validation' };
  if (error instanceof UnauthorizedError) return { status: 401, title: 'Unauthorized', type: 'unauthorized' };
  if (error instanceof ForbiddenError) return { status: 403, title: 'Access Denied', type: 'forbidden' };
  if (error instanceof InactiveUserError) return { status: 403, title: 'Account Inactive', type: 'inactive-user' };
  if (error instanceof BusinessRuleError) return { status: 422, title: 'Business Rule Violation', type: 'business-rule' };
  return { status: 500, title: 'Internal Error', type: 'internal' };
}

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction): void {
  const requestId = (req as any).id;

  // Zod validation errors
  if (err instanceof ZodError) {
    const fieldErrors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
      code: e.code,
    }));

    const problem: ProblemDetail = {
      type: 'https://api.finance-app.com/errors/validation',
      title: 'Validation Failed',
      status: 400,
      detail: 'One or more fields have invalid values.',
      instance: req.originalUrl,
      timestamp: new Date().toISOString(),
      requestId,
      fieldErrors,
    };

    logger.warn('Validation error', { requestId, errors: fieldErrors });
    res.status(400).type('application/problem+json').json(problem);
    return;
  }

  // Domain errors
  if (err instanceof DomainError) {
    const { status, title, type } = mapDomainErrorToStatus(err);

    const problem: ProblemDetail = {
      type: `https://api.finance-app.com/errors/${type}`,
      title,
      status,
      detail: err.message,
      instance: req.originalUrl,
      timestamp: new Date().toISOString(),
      requestId,
    };

    // Add field errors for ValidationError
    if (err instanceof ValidationError && err.fieldErrors.length > 0) {
      problem.fieldErrors = err.fieldErrors;
    }

    if (status >= 500) {
      logger.error('Server error', { error: err.message, stack: err.stack, requestId });
    } else {
      logger.warn(`Client error: ${err.message}`, { requestId, status });
    }

    res.status(status).type('application/problem+json').json(problem);
    return;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    const problem: ProblemDetail = {
      type: 'https://api.finance-app.com/errors/unauthorized',
      title: 'Unauthorized',
      status: 401,
      detail: err.name === 'TokenExpiredError' ? 'Token has expired.' : 'Invalid token.',
      instance: req.originalUrl,
      timestamp: new Date().toISOString(),
      requestId,
    };

    res.status(401).type('application/problem+json').json(problem);
    return;
  }

  // Prisma known errors
  if (err.constructor.name === 'PrismaClientKnownRequestError') {
    const prismaErr = err as any;
    if (prismaErr.code === 'P2002') {
      const problem: ProblemDetail = {
        type: 'https://api.finance-app.com/errors/conflict',
        title: 'Conflict',
        status: 409,
        detail: 'A resource with this unique identifier already exists.',
        instance: req.originalUrl,
        timestamp: new Date().toISOString(),
        requestId,
      };
      res.status(409).type('application/problem+json').json(problem);
      return;
    }
  }

  // Unknown errors — never expose stack to client
  logger.error('Unexpected error', { error: err.message, stack: err.stack, requestId });

  const problem: ProblemDetail = {
    type: 'https://api.finance-app.com/errors/internal',
    title: 'Internal Server Error',
    status: 500,
    detail: 'An unexpected error occurred. Please try again later.',
    instance: req.originalUrl,
    timestamp: new Date().toISOString(),
    requestId,
  };

  res.status(500).type('application/problem+json').json(problem);
}
