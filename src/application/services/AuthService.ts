import { AuthUseCase } from '../ports/inbound';
import {
  UserRepositoryPort,
  TokenProviderPort,
  PasswordHasherPort,
  OAuthProviderPort,
  RoleRepositoryPort,
} from '../ports/outbound';
import { RegisterDto, LoginDto, OAuthLoginDto, AuthResultDto, UserResponseDto } from '../dto';
import { RoleName } from '../../domain/types';
import { NotFoundError, UnauthorizedError, ConflictError, InactiveUserError } from '../../domain/errors';
import { User } from '../../domain/entities/User';
import { config } from '../../infrastructure/config';

function toUserResponse(user: User): UserResponseDto {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    status: user.status,
    roles: user.roles,
    oauthProvider: user.oauthProvider,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

interface AuthServiceDeps {
  userRepository: UserRepositoryPort;
  roleRepository: RoleRepositoryPort;
  tokenProvider: TokenProviderPort;
  passwordHasher: PasswordHasherPort;
  oauthProvider: OAuthProviderPort;
}

export class AuthService implements AuthUseCase {
  private userRepo: UserRepositoryPort;
  private roleRepo: RoleRepositoryPort;
  private tokenProvider: TokenProviderPort;
  private passwordHasher: PasswordHasherPort;
  private oauthProvider: OAuthProviderPort;

  constructor({ userRepository, roleRepository, tokenProvider, passwordHasher, oauthProvider }: AuthServiceDeps) {
    this.userRepo = userRepository;
    this.roleRepo = roleRepository;
    this.tokenProvider = tokenProvider;
    this.passwordHasher = passwordHasher;
    this.oauthProvider = oauthProvider;
  }

  async register(dto: RegisterDto): Promise<UserResponseDto> {
    const exists = await this.userRepo.existsByEmail(dto.email);
    if (exists) {
      throw new ConflictError(`A user with email '${dto.email}' already exists.`);
    }

    const hashedPassword = await this.passwordHasher.hash(dto.password);
    const user = await this.userRepo.create({
      email: dto.email,
      passwordHash: hashedPassword,
      firstName: dto.firstName,
      lastName: dto.lastName,
      roleNames: [RoleName.VIEWER], // default role
    });

    return toUserResponse(user);
  }

  async login(dto: LoginDto): Promise<AuthResultDto> {
    const user = await this.userRepo.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    if (!user.isActive()) {
      throw new InactiveUserError();
    }

    if (!user.passwordHash) {
      throw new UnauthorizedError('This account uses OAuth login. Please sign in with your OAuth provider.');
    }

    const isValid = await this.passwordHasher.compare(dto.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    const accessToken = this.tokenProvider.generateToken({
      userId: user.id,
      roles: user.roles,
    });

    return {
      accessToken,
      expiresIn: config.jwt.expiresIn,
      user: toUserResponse(user),
    };
  }

  async oauthLogin(dto: OAuthLoginDto): Promise<AuthResultDto> {
    const oauthInfo = await this.oauthProvider.exchangeCode(dto.code, dto.redirectUri);

    // Check if user already exists by OAuth ID
    let user = await this.userRepo.findByOAuthId(oauthInfo.provider, oauthInfo.oauthId);

    if (!user) {
      // Check if email already registered (link accounts)
      user = await this.userRepo.findByEmail(oauthInfo.email);
      if (user) {
        // User exists with this email but different auth method — conflict
        throw new ConflictError(
          `An account with email '${oauthInfo.email}' already exists. Please login with your password.`,
        );
      }

      // Create new user with default VIEWER role
      user = await this.userRepo.create({
        email: oauthInfo.email,
        firstName: oauthInfo.firstName,
        lastName: oauthInfo.lastName,
        oauthProvider: oauthInfo.provider,
        oauthId: oauthInfo.oauthId,
        roleNames: [RoleName.VIEWER],
      });
    }

    if (!user.isActive()) {
      throw new InactiveUserError();
    }

    const accessToken = this.tokenProvider.generateToken({
      userId: user.id,
      roles: user.roles,
    });

    return {
      accessToken,
      expiresIn: config.jwt.expiresIn,
      user: toUserResponse(user),
    };
  }

  async getMe(userId: string): Promise<UserResponseDto> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new NotFoundError('User', userId);
    }
    return toUserResponse(user);
  }
}
