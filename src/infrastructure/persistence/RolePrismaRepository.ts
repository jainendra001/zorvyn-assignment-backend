import { PrismaClient } from '@prisma/client';
import { RoleRepositoryPort } from '../../application/ports/outbound';
import { Role } from '../../domain/entities/Role';
import { RoleName } from '../../domain/types';
import { RoleMapper } from './mappers';

interface RolePrismaRepoDeps {
  prismaClient: PrismaClient;
}

export class RolePrismaRepository implements RoleRepositoryPort {
  private prisma: PrismaClient;

  constructor({ prismaClient }: RolePrismaRepoDeps) {
    this.prisma = prismaClient;
  }

  async findByName(name: RoleName): Promise<Role | null> {
    const role = await this.prisma.role.findUnique({ where: { name } });
    return role ? RoleMapper.toDomain(role) : null;
  }

  async findByNames(names: RoleName[]): Promise<Role[]> {
    const roles = await this.prisma.role.findMany({ where: { name: { in: names } } });
    return roles.map(RoleMapper.toDomain);
  }

  async findAll(): Promise<Role[]> {
    const roles = await this.prisma.role.findMany();
    return roles.map(RoleMapper.toDomain);
  }

  async create(name: RoleName, description?: string): Promise<Role> {
    const role = await this.prisma.role.create({ data: { name, description: description || null } });
    return RoleMapper.toDomain(role);
  }
}
