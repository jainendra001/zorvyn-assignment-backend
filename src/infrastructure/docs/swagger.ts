import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Finance Dashboard API',
      version: '1.0.0',
      description: 'Finance Data Processing & Access Control Backend — Hexagonal Architecture',
      contact: { name: 'Developer' },
    },
    servers: [{ url: '/api/v1', description: 'API v1' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token obtained from /auth/login or /auth/oauth2',
        },
      },
    },
    security: [{ bearerAuth: [] }],
    tags: [
      { name: 'Auth', description: 'Authentication & OAuth2' },
      { name: 'Users', description: 'User management (ADMIN only)' },
      { name: 'Records', description: 'Financial records CRUD' },
      { name: 'Dashboard', description: 'Analytics & summaries' },
    ],
  },
  apis: ['./src/infrastructure/web/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
