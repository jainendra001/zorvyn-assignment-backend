import { PrismaClient } from '@prisma/client';
import { UserRepositoryPort } from '../../application/ports/outbound';
import { User } from '../../domain/entities/User';
import { PaginationParams, RoleName } from '../../domain/types';
import { UserMapper } from './mappers';

const userInclude = { roles: { include: { role: true } } };

interface UserPrismaRepoDeps {
  prismaClient: PrismaClient;
}

export class UserPrismaRepository implements UserRepositoryPort {
  private prisma: PrismaClient;

  constructor({ prismaClient }: UserPrismaRepoDeps) {
    this.prisma = prismaClient;
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { id }, include: userInclude });
    return user ? UserMapper.toDomain(user) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { email }, include: userInclude });
    return user ? UserMapper.toDomain(user) : null;
  }

  async findByOAuthId(provider: string, oauthId: string): Promise<User | null> {
    const user = await this.prisma.user.findFirst({
      where: { oauthProvider: provider, oauthId },
      include: userInclude,
    });
    return user ? UserMapper.toDomain(user) : null;
  }

  async findAll(pagination: PaginationParams, search?: string): Promise<{ data: User[]; total: number }> {
    const where: any = {};
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' as const } },
        { firstName: { contains: search, mode: 'insensitive' as const } },
        { lastName: { contains: search, mode: 'insensitive' as const } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        include: userInclude,
        skip: (pagination.page - 1) * pagination.limit,
        take: pagination.limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { data: data.map(UserMapper.toDomain), total };
  }

  async create(data: {
    email: string;
    passwordHash?: string;
    firstName: string;
    lastName: string;
    oauthProvider?: string;
    oauthId?: string;
    roleNames: RoleName[];
  }): Promise<User> {
    // First find role IDs
    const roles = await this.prisma.role.findMany({
      where: { name: { in: data.roleNames } },
    });

    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        passwordHash: data.passwordHash || null,
        firstName: data.firstName,
        lastName: data.lastName,
        oauthProvider: data.oauthProvider || null,
        oauthId: data.oauthId || null,
        roles: {
          create: roles.map((role) => ({ roleId: role.id })),
        },
      },
      include: userInclude,
    });

    return UserMapper.toDomain(user);
  }

  async update(id: string, data: Partial<{ email: string; firstName: string; lastName: string; status: string }>): Promise<User> {
    const user = await this.prisma.user.update({
      where: { id },
      data,
      include: userInclude,
    });
    return UserMapper.toDomain(user);
  }

  async updateRoles(id: string, roleNames: RoleName[]): Promise<User> {
    const roles = await this.prisma.role.findMany({
      where: { name: { in: roleNames } },
    });

    // Delete existing roles and create new ones
    await this.prisma.userRole.deleteMany({ where: { userId: id } });
    await this.prisma.userRole.createMany({
      data: roles.map((role) => ({ userId: id, roleId: role.id })),
    });

    const user = await this.prisma.user.findUnique({ where: { id }, include: userInclude });
    return UserMapper.toDomain(user!);
  }

  async existsByEmail(email: string): Promise<boolean> {
    const count = await this.prisma.user.count({ where: { email } });
    return count > 0;
  }
}
