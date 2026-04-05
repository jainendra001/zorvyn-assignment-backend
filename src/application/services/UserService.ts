import { UserManagementUseCase } from '../ports/inbound';
import { UserRepositoryPort, RoleRepositoryPort } from '../ports/outbound';
import { UpdateUserDto, UserResponseDto } from '../dto';
import { PaginatedResult, PaginationParams, RoleName } from '../../domain/types';
import { NotFoundError, ValidationError } from '../../domain/errors';
import { User } from '../../domain/entities/User';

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

interface UserServiceDeps {
  userRepository: UserRepositoryPort;
  roleRepository: RoleRepositoryPort;
}

export class UserService implements UserManagementUseCase {
  private userRepo: UserRepositoryPort;
  private roleRepo: RoleRepositoryPort;

  constructor({ userRepository, roleRepository }: UserServiceDeps) {
    this.userRepo = userRepository;
    this.roleRepo = roleRepository;
  }

  async listUsers(pagination: PaginationParams, search?: string): Promise<PaginatedResult<UserResponseDto>> {
    const { data, total } = await this.userRepo.findAll(pagination, search);
    const totalPages = Math.ceil(total / pagination.limit);
    return {
      data: data.map(toUserResponse),
      meta: {
        page: pagination.page,
        limit: pagination.limit,
        totalItems: total,
        totalPages,
        hasNextPage: pagination.page < totalPages,
        hasPreviousPage: pagination.page > 1,
      },
    };
  }

  async getUserById(id: string): Promise<UserResponseDto> {
    const user = await this.userRepo.findById(id);
    if (!user) throw new NotFoundError('User', id);
    return toUserResponse(user);
  }

  async updateUser(id: string, dto: UpdateUserDto): Promise<UserResponseDto> {
    const existing = await this.userRepo.findById(id);
    if (!existing) throw new NotFoundError('User', id);

    const updated = await this.userRepo.update(id, {
      ...(dto.email && { email: dto.email }),
      ...(dto.firstName && { firstName: dto.firstName }),
      ...(dto.lastName && { lastName: dto.lastName }),
    });

    return toUserResponse(updated);
  }

  async updateUserStatus(id: string, status: string): Promise<UserResponseDto> {
    const existing = await this.userRepo.findById(id);
    if (!existing) throw new NotFoundError('User', id);

    if (!['ACTIVE', 'INACTIVE'].includes(status)) {
      throw new ValidationError('Invalid status value.', [
        { field: 'status', message: 'Status must be ACTIVE or INACTIVE.' },
      ]);
    }

    const updated = await this.userRepo.update(id, { status });
    return toUserResponse(updated);
  }

  async assignRoles(id: string, roles: RoleName[]): Promise<UserResponseDto> {
    const existing = await this.userRepo.findById(id);
    if (!existing) throw new NotFoundError('User', id);

    // Validate roles exist
    const validRoles = await this.roleRepo.findByNames(roles);
    if (validRoles.length !== roles.length) {
      throw new ValidationError('One or more role names are invalid.', [
        { field: 'roles', message: `Valid roles: ${Object.values(RoleName).join(', ')}` },
      ]);
    }

    const updated = await this.userRepo.updateRoles(id, roles);
    return toUserResponse(updated);
  }
}
