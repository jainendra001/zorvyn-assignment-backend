import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { ZodSchema } from 'zod';
import { TokenProviderPort } from '../../../application/ports/outbound';
import { UnauthorizedError, ForbiddenError } from '../../../domain/errors';
import { RoleName } from '../../../domain/types';

// ──────────── Request ID Middleware ────────────
export function requestId(req: Request, _res: Response, next: NextFunction): void {
  (req as any).id = req.headers['x-request-id'] || uuidv4();
  next();
}

// ──────────── JWT Authentication Middleware ────────────
export function createAuthenticateMiddleware(tokenProvider: TokenProviderPort) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedError('Missing or invalid Authorization header.');
    }

    const token = authHeader.split(' ')[1];
    try {
      const decoded = tokenProvider.verifyToken(token);
      (req as any).user = {
        userId: decoded.userId,
        roles: decoded.roles,
      };
      next();
    } catch {
      throw new UnauthorizedError('Invalid or expired token.');
    }
  };
}

// ──────────── RBAC Authorization Middleware ────────────
export function authorize(...allowedRoles: RoleName[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const user = (req as any).user;
    if (!user) {
      throw new UnauthorizedError('Authentication required.');
    }

    const hasRole = user.roles.some((role: RoleName) => allowedRoles.includes(role));
    if (!hasRole) {
      throw new ForbiddenError(
        `Requires one of roles: [${allowedRoles.join(', ')}]. You have: [${user.roles.join(', ')}].`
      );
    }

    next();
  };
}

// ──────────── Zod Validation Middleware ────────────
export function validate(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    next();
  };
}

// ──────────── Async Handler Wrapper ────────────
export function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
