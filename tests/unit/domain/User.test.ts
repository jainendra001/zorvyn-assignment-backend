import { User } from '../../../src/domain/entities/User';
import { RoleName, UserStatus } from '../../../src/domain/types';

describe('User Entity', () => {
  const createUser = (roles: RoleName[] = [RoleName.VIEWER], status = UserStatus.ACTIVE) =>
    new User('u-1', 'test@test.com', 'hash', 'John', 'Doe', status, null, null, roles, new Date(), new Date());

  test('should check if user has a specific role', () => {
    const admin = createUser([RoleName.ADMIN]);
    expect(admin.hasRole(RoleName.ADMIN)).toBe(true);
    expect(admin.hasRole(RoleName.VIEWER)).toBe(false);
  });

  test('viewer cannot view all records', () => {
    const viewer = createUser([RoleName.VIEWER]);
    expect(viewer.canViewAllRecords()).toBe(false);
  });

  test('analyst can view all records', () => {
    const analyst = createUser([RoleName.ANALYST]);
    expect(analyst.canViewAllRecords()).toBe(true);
  });

  test('admin can manage records and users', () => {
    const admin = createUser([RoleName.ADMIN]);
    expect(admin.canManageRecords()).toBe(true);
    expect(admin.canManageUsers()).toBe(true);
  });

  test('viewer cannot manage records', () => {
    const viewer = createUser([RoleName.VIEWER]);
    expect(viewer.canManageRecords()).toBe(false);
    expect(viewer.canManageUsers()).toBe(false);
  });

  test('inactive user is detected', () => {
    const inactive = createUser([RoleName.VIEWER], UserStatus.INACTIVE);
    expect(inactive.isActive()).toBe(false);
  });

  test('should detect OAuth user', () => {
    const oauthUser = new User('u-2', 'g@g.com', null, 'G', 'User', UserStatus.ACTIVE, 'google', 'gid123', [RoleName.VIEWER], new Date(), new Date());
    expect(oauthUser.isOAuthUser()).toBe(true);
  });
});
