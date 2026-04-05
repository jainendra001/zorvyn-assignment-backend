import { RoleName, RecordType } from '../domain/types';

// ──────────── Auth DTOs ────────────
export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface OAuthLoginDto {
  code: string;
  redirectUri: string;
  provider: string;
}

export interface AuthResultDto {
  accessToken: string;
  expiresIn: string;
  user: UserResponseDto;
}

// ──────────── User DTOs ────────────
export interface UserResponseDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  roles: RoleName[];
  oauthProvider: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserDto {
  email?: string;
  firstName?: string;
  lastName?: string;
}

// ──────────── Finance Record DTOs ────────────
export interface CreateRecordDto {
  amount: number;
  type: RecordType;
  category: string;
  date: string;
  notes?: string;
}

export interface UpdateRecordDto {
  amount?: number;
  type?: RecordType;
  category?: string;
  date?: string;
  notes?: string;
}

export interface RecordResponseDto {
  id: string;
  userId: string;
  amount: number;
  type: string;
  category: string;
  date: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

// ──────────── Dashboard DTOs ────────────
export interface DashboardSummaryDto {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  recordCount: number;
}

export interface CategoryTotalDto {
  category: string;
  total: number;
  count: number;
}

export interface TrendDto {
  period: string;
  income: number;
  expense: number;
  net: number;
}
