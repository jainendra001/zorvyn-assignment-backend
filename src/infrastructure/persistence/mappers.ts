import { User as PrismaUser, Role as PrismaRole, FinancialRecord as PrismaRecord, UserRole } from '@prisma/client';
import { User } from '../../domain/entities/User';
import { FinancialRecord } from '../../domain/entities/FinancialRecord';
import { Role } from '../../domain/entities/Role';
import { RoleName, UserStatus, RecordType } from '../../domain/types';

type PrismaUserWithRoles = PrismaUser & {
  roles: (UserRole & { role: PrismaRole })[];
};

export class UserMapper {
  static toDomain(prismaUser: PrismaUserWithRoles): User {
    return new User(
      prismaUser.id,
      prismaUser.email,
      prismaUser.passwordHash,
      prismaUser.firstName,
      prismaUser.lastName,
      prismaUser.status as UserStatus,
      prismaUser.oauthProvider,
      prismaUser.oauthId,
      prismaUser.roles.map((ur) => ur.role.name as RoleName),
      prismaUser.createdAt,
      prismaUser.updatedAt,
    );
  }
}

export class FinancialRecordMapper {
  static toDomain(prismaRecord: PrismaRecord): FinancialRecord {
    return new FinancialRecord(
      prismaRecord.id,
      prismaRecord.userId,
      prismaRecord.amount,
      prismaRecord.type as RecordType,
      prismaRecord.category,
      prismaRecord.date.toISOString().split('T')[0],
      prismaRecord.notes,
      prismaRecord.deleted,
      prismaRecord.createdAt,
      prismaRecord.updatedAt,
    );
  }
}

export class RoleMapper {
  static toDomain(prismaRole: PrismaRole): Role {
    return new Role(
      prismaRole.id,
      prismaRole.name as RoleName,
      prismaRole.description,
    );
  }
}
