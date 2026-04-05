import { User } from '../../domain/entities/User';
import { FinancialRecord } from '../../domain/entities/FinancialRecord';
import { Role } from '../../domain/entities/Role';
import { RecordFilterParams, PaginationParams, RoleName } from '../../domain/types';

// ──────────────────────────────────────────
// User Repository Port
// ──────────────────────────────────────────
export interface UserRepositoryPort {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByOAuthId(provider: string, oauthId: string): Promise<User | null>;
  findAll(pagination: PaginationParams, search?: string): Promise<{ data: User[]; total: number }>;
  create(data: {
    email: string;
    passwordHash?: string;
    firstName: string;
    lastName: string;
    oauthProvider?: string;
    oauthId?: string;
    roleNames: RoleName[];
  }): Promise<User>;
  update(id: string, data: Partial<{
    email: string;
    firstName: string;
    lastName: string;
    status: string;
  }>): Promise<User>;
  updateRoles(id: string, roleNames: RoleName[]): Promise<User>;
  existsByEmail(email: string): Promise<boolean>;
}

// ──────────────────────────────────────────
// Finance Record Repository Port
// ──────────────────────────────────────────
export interface FinanceRecordRepositoryPort {
  findById(id: string): Promise<FinancialRecord | null>;
  findAll(
    filters: RecordFilterParams,
    pagination: PaginationParams,
    userId?: string, // null = all users (for admin/analyst)
  ): Promise<{ data: FinancialRecord[]; total: number }>;
  create(data: {
    userId: string;
    amount: number;
    type: string;
    category: string;
    date: string;
    notes?: string;
  }): Promise<FinancialRecord>;
  update(id: string, data: Partial<{
    amount: number;
    type: string;
    category: string;
    date: string;
    notes: string;
  }>): Promise<FinancialRecord>;
  softDelete(id: string): Promise<void>;
  getSummary(userId?: string, startDate?: string, endDate?: string): Promise<{
    totalIncome: number;
    totalExpenses: number;
    netBalance: number;
    recordCount: number;
  }>;
  getCategoryTotals(
    userId?: string,
    type?: string,
    startDate?: string,
    endDate?: string,
  ): Promise<Array<{ category: string; total: number; count: number }>>;
  getMonthlyTrends(
    userId?: string,
    months?: number,
  ): Promise<Array<{ month: string; income: number; expense: number; net: number }>>;
  getRecentRecords(limit: number, userId?: string): Promise<FinancialRecord[]>;
}

// ──────────────────────────────────────────
// Role Repository Port
// ──────────────────────────────────────────
export interface RoleRepositoryPort {
  findByName(name: RoleName): Promise<Role | null>;
  findByNames(names: RoleName[]): Promise<Role[]>;
  findAll(): Promise<Role[]>;
  create(name: RoleName, description?: string): Promise<Role>;
}

// ──────────────────────────────────────────
// Token Provider Port
// ──────────────────────────────────────────
export interface TokenProviderPort {
  generateToken(payload: { userId: string; roles: RoleName[] }): string;
  verifyToken(token: string): { userId: string; roles: RoleName[] };
}

// ──────────────────────────────────────────
// Password Hasher Port
// ──────────────────────────────────────────
export interface PasswordHasherPort {
  hash(password: string): Promise<string>;
  compare(password: string, hash: string): Promise<boolean>;
}

// ──────────────────────────────────────────
// OAuth Provider Port
// ──────────────────────────────────────────
export interface OAuthProviderPort {
  getAuthUrl(redirectUri: string): string;
  exchangeCode(code: string, redirectUri: string): Promise<{
    email: string;
    firstName: string;
    lastName: string;
    oauthId: string;
    provider: string;
  }>;
}
