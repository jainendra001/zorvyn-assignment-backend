import { User } from '../../domain/entities/User';

import {
  PaginatedResult,
  PaginationParams,
  RecordFilterParams,
  RoleName,
  DashboardDateRange,
} from '../../domain/types';
import {
  LoginDto,
  RegisterDto,
  OAuthLoginDto,
  AuthResultDto,
  CreateRecordDto,
  UpdateRecordDto,
  UpdateUserDto,
  DashboardSummaryDto,
  CategoryTotalDto,
  TrendDto,
  UserResponseDto,
  RecordResponseDto,
} from '../dto';

// ──────────────────────────────────────────
// Auth Use Case
// ──────────────────────────────────────────
export interface AuthUseCase {
  register(dto: RegisterDto): Promise<UserResponseDto>;
  login(dto: LoginDto): Promise<AuthResultDto>;
  oauthLogin(dto: OAuthLoginDto): Promise<AuthResultDto>;
  getMe(userId: string): Promise<UserResponseDto>;
}

// ──────────────────────────────────────────
// User Management Use Case
// ──────────────────────────────────────────
export interface UserManagementUseCase {
  listUsers(pagination: PaginationParams, search?: string): Promise<PaginatedResult<UserResponseDto>>;
  getUserById(id: string): Promise<UserResponseDto>;
  updateUser(id: string, dto: UpdateUserDto): Promise<UserResponseDto>;
  updateUserStatus(id: string, status: string): Promise<UserResponseDto>;
  assignRoles(id: string, roles: RoleName[]): Promise<UserResponseDto>;
}

// ──────────────────────────────────────────
// Finance Record Use Case
// ──────────────────────────────────────────
export interface FinanceRecordUseCase {
  createRecord(dto: CreateRecordDto, userId: string): Promise<RecordResponseDto>;
  getRecordById(id: string, requestingUser: User): Promise<RecordResponseDto>;
  listRecords(
    filters: RecordFilterParams,
    pagination: PaginationParams,
    requestingUser: User,
  ): Promise<PaginatedResult<RecordResponseDto>>;
  updateRecord(id: string, dto: UpdateRecordDto, requestingUser: User): Promise<RecordResponseDto>;
  deleteRecord(id: string, requestingUser: User): Promise<void>;
}

// ──────────────────────────────────────────
// Dashboard Use Case
// ──────────────────────────────────────────
export interface DashboardUseCase {
  getSummary(dateRange: DashboardDateRange, requestingUser: User): Promise<DashboardSummaryDto>;
  getCategoryTotals(
    dateRange: DashboardDateRange,
    type?: string,
    requestingUser?: User,
  ): Promise<CategoryTotalDto[]>;
  getTrends(
    period: 'monthly' | 'weekly',
    months: number,
    requestingUser?: User,
  ): Promise<TrendDto[]>;
  getRecentActivity(limit: number, requestingUser: User): Promise<RecordResponseDto[]>;
}
