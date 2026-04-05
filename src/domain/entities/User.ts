import { RoleName, UserStatus } from '../types';

export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly passwordHash: string | null,
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly status: UserStatus,
    public readonly oauthProvider: string | null,
    public readonly oauthId: string | null,
    public readonly roles: RoleName[],
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}

  isActive(): boolean {
    return this.status === UserStatus.ACTIVE;
  }

  hasRole(role: RoleName): boolean {
    return this.roles.includes(role);
  }

  hasAnyRole(...roles: RoleName[]): boolean {
    return roles.some((role) => this.roles.includes(role));
  }

  canViewAllRecords(): boolean {
    return this.hasAnyRole(RoleName.ANALYST, RoleName.ADMIN);
  }

  canManageRecords(): boolean {
    return this.hasRole(RoleName.ADMIN);
  }

  canManageUsers(): boolean {
    return this.hasRole(RoleName.ADMIN);
  }

  canAccessCategoryTotals(): boolean {
    return this.hasAnyRole(RoleName.ANALYST, RoleName.ADMIN);
  }

  canAccessTrends(): boolean {
    return this.hasAnyRole(RoleName.ANALYST, RoleName.ADMIN);
  }

  isOAuthUser(): boolean {
    return this.oauthProvider !== null;
  }
}
