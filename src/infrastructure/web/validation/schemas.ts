import { z } from 'zod';

// ──────────── Auth Schemas ────────────

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter.')
      .regex(/[0-9]/, 'Password must contain at least one number.'),
    firstName: z.string().min(1, 'First name is required.').max(100),
    lastName: z.string().min(1, 'Last name is required.').max(100),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address.'),
    password: z.string().min(1, 'Password is required.'),
  }),
});

export const oauthLoginSchema = z.object({
  body: z.object({
    code: z.string().min(1, 'Authorization code is required.'),
    redirectUri: z.string().url('Invalid redirect URI.'),
    provider: z.enum(['google'], { errorMap: () => ({ message: 'Unsupported OAuth provider. Supported: google' }) }),
  }),
});

// ──────────── User Schemas ────────────

export const updateUserSchema = z.object({
  params: z.object({ id: z.string().uuid('Invalid user ID.') }),
  body: z.object({
    email: z.string().email().optional(),
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
  }).refine((data) => Object.keys(data).length > 0, { message: 'At least one field must be provided.' }),
});

export const updateUserStatusSchema = z.object({
  params: z.object({ id: z.string().uuid('Invalid user ID.') }),
  body: z.object({
    status: z.enum(['ACTIVE', 'INACTIVE'], { errorMap: () => ({ message: 'Status must be ACTIVE or INACTIVE.' }) }),
  }),
});

export const assignRolesSchema = z.object({
  params: z.object({ id: z.string().uuid('Invalid user ID.') }),
  body: z.object({
    roles: z.array(z.enum(['VIEWER', 'ANALYST', 'ADMIN'])).min(1, 'At least one role is required.'),
  }),
});

export const listUsersSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(100).default(30),
    search: z.string().optional(),
  }),
});

// ──────────── Finance Record Schemas ────────────

export const createRecordSchema = z.object({
  body: z.object({
    amount: z.number().positive('Amount must be positive.'),
    type: z.enum(['INCOME', 'EXPENSE'], { errorMap: () => ({ message: 'Type must be INCOME or EXPENSE.' }) }),
    category: z.string().min(1, 'Category is required.').max(100),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format.'),
    notes: z.string().max(500).optional(),
  }),
});

export const updateRecordSchema = z.object({
  params: z.object({ id: z.string().uuid('Invalid record ID.') }),
  body: z.object({
    amount: z.number().positive().optional(),
    type: z.enum(['INCOME', 'EXPENSE']).optional(),
    category: z.string().min(1).max(100).optional(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    notes: z.string().max(500).optional(),
  }).refine((data) => Object.keys(data).length > 0, { message: 'At least one field must be provided.' }),
});

export const listRecordsSchema = z.object({
  query: z.object({
    type: z.enum(['INCOME', 'EXPENSE']).optional(),
    category: z.string().optional(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    search: z.string().optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(100).default(30),
    sortBy: z.enum(['date', 'amount', 'createdAt']).default('date'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  }),
});

export const recordIdSchema = z.object({
  params: z.object({ id: z.string().uuid('Invalid record ID.') }),
});

// ──────────── Dashboard Schemas ────────────

export const dashboardSummarySchema = z.object({
  query: z.object({
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  }),
});

export const categoryTotalsSchema = z.object({
  query: z.object({
    type: z.enum(['INCOME', 'EXPENSE']).optional(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  }),
});

export const trendsSchema = z.object({
  query: z.object({
    period: z.enum(['monthly', 'weekly']).default('monthly'),
    months: z.coerce.number().int().min(1).max(24).default(12),
  }),
});

export const recentActivitySchema = z.object({
  query: z.object({
    limit: z.coerce.number().int().min(1).max(50).default(10),
  }),
});

export const userIdSchema = z.object({
  params: z.object({ id: z.string().uuid('Invalid user ID.') }),
});
