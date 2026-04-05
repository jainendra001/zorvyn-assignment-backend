import { AuthService } from '../../../src/application/services/AuthService';
import { ConflictError, UnauthorizedError, InactiveUserError } from '../../../src/domain/errors';
import { User } from '../../../src/domain/entities/User';
import { RoleName, UserStatus } from '../../../src/domain/types';

describe('AuthService', () => {
  let authService: AuthService;
  let mockUserRepo: any;
  let mockRoleRepo: any;
  let mockTokenProvider: any;
  let mockPasswordHasher: any;
  let mockOauthProvider: any;

  const mockUser = new User(
    'user-1', 'test@test.com', '$2a$12$hashedpassword', 'John', 'Doe',
    UserStatus.ACTIVE, null, null, [RoleName.VIEWER], new Date(), new Date(),
  );

  beforeEach(() => {
    mockUserRepo = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      findByOAuthId: jest.fn(),
      existsByEmail: jest.fn(),
      create: jest.fn(),
    };
    mockRoleRepo = { findByNames: jest.fn() };
    mockTokenProvider = {
      generateToken: jest.fn().mockReturnValue('jwt-token'),
    };
    mockPasswordHasher = {
      hash: jest.fn().mockResolvedValue('$2a$12$hashed'),
      compare: jest.fn(),
    };
    mockOauthProvider = { exchangeCode: jest.fn() };

    authService = new AuthService({
      userRepository: mockUserRepo,
      roleRepository: mockRoleRepo,
      tokenProvider: mockTokenProvider,
      passwordHasher: mockPasswordHasher,
      oauthProvider: mockOauthProvider,
    });
  });

  describe('register', () => {
    test('should throw ConflictError if email exists', async () => {
      mockUserRepo.existsByEmail.mockResolvedValue(true);
      await expect(authService.register({
        email: 'test@test.com', password: 'Pass123!', firstName: 'J', lastName: 'D',
      })).rejects.toThrow(ConflictError);
    });

    test('should create user with hashed password and VIEWER role', async () => {
      mockUserRepo.existsByEmail.mockResolvedValue(false);
      mockUserRepo.create.mockResolvedValue(mockUser);

      const result = await authService.register({
        email: 'test@test.com', password: 'Pass123!', firstName: 'John', lastName: 'Doe',
      });

      expect(mockPasswordHasher.hash).toHaveBeenCalledWith('Pass123!');
      expect(mockUserRepo.create).toHaveBeenCalledWith(expect.objectContaining({
        roleNames: [RoleName.VIEWER],
      }));
      expect(result.email).toBe('test@test.com');
    });
  });

  describe('login', () => {
    test('should throw UnauthorizedError for wrong email', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(null);
      await expect(authService.login({ email: 'x@x.com', password: 'pass' }))
        .rejects.toThrow(UnauthorizedError);
    });

    test('should throw InactiveUserError for inactive user', async () => {
      const inactiveUser = new User('u-1', 'e@e.com', 'hash', 'J', 'D', UserStatus.INACTIVE, null, null, [RoleName.VIEWER], new Date(), new Date());
      mockUserRepo.findByEmail.mockResolvedValue(inactiveUser);
      await expect(authService.login({ email: 'e@e.com', password: 'pass' }))
        .rejects.toThrow(InactiveUserError);
    });

    test('should throw UnauthorizedError for wrong password', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(mockUser);
      mockPasswordHasher.compare.mockResolvedValue(false);
      await expect(authService.login({ email: 'test@test.com', password: 'wrong' }))
        .rejects.toThrow(UnauthorizedError);
    });

    test('should return token on successful login', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(mockUser);
      mockPasswordHasher.compare.mockResolvedValue(true);

      const result = await authService.login({ email: 'test@test.com', password: 'correct' });

      expect(result.accessToken).toBe('jwt-token');
      expect(result.user.email).toBe('test@test.com');
    });
  });
});
