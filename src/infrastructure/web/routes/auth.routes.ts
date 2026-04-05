import { Router } from 'express';
import { AwilixContainer } from 'awilix';
import { asyncHandler, validate, createAuthenticateMiddleware } from '../middleware';
import { registerSchema, loginSchema, oauthLoginSchema } from '../validation/schemas';
import { AuthController } from '../controllers/AuthController';

export function createAuthRoutes(container: AwilixContainer): Router {
  const router = Router();
  const controller = container.resolve<AuthController>('authController');
  const authenticate = createAuthenticateMiddleware(container.resolve('tokenProvider'));

  /**
   * @swagger
   * /auth/register:
   *   post:
   *     tags: [Auth]
   *     summary: Register a new user
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [email, password, firstName, lastName]
   *             properties:
   *               email: { type: string, format: email }
   *               password: { type: string, minLength: 8 }
   *               firstName: { type: string }
   *               lastName: { type: string }
   *     responses:
   *       201: { description: User created }
   *       400: { description: Validation error }
   *       409: { description: Email already exists }
   */
  router.post('/register', validate(registerSchema), asyncHandler(controller.register));

  /**
   * @swagger
   * /auth/login:
   *   post:
   *     tags: [Auth]
   *     summary: Login with email/password
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [email, password]
   *             properties:
   *               email: { type: string }
   *               password: { type: string }
   *     responses:
   *       200: { description: JWT token returned }
   *       401: { description: Invalid credentials }
   */
  router.post('/login', validate(loginSchema), asyncHandler(controller.login));

  /**
   * @swagger
   * /auth/oauth2:
   *   post:
   *     tags: [Auth]
   *     summary: Login via OAuth2 provider
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [code, redirectUri, provider]
   *             properties:
   *               code: { type: string }
   *               redirectUri: { type: string }
   *               provider: { type: string, enum: [google] }
   *     responses:
   *       200: { description: JWT token returned }
   */
  router.post('/oauth2', validate(oauthLoginSchema), asyncHandler(controller.oauthLogin));

  /**
   * @swagger
   * /auth/me:
   *   get:
   *     tags: [Auth]
   *     summary: Get current user info
   *     security: [{ bearerAuth: [] }]
   *     responses:
   *       200: { description: Current user data }
   */
  router.get('/me', authenticate, asyncHandler(controller.getMe));

  return router;
}
