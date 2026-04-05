import { createContainer, asClass, asFunction, InjectionMode, AwilixContainer } from 'awilix';


// Persistence
import { getPrismaClient } from './infrastructure/persistence/prisma';
import { UserPrismaRepository } from './infrastructure/persistence/UserPrismaRepository';
import { FinanceRecordPrismaRepository } from './infrastructure/persistence/FinanceRecordPrismaRepository';
import { RolePrismaRepository } from './infrastructure/persistence/RolePrismaRepository';

// Security
import { JwtTokenService } from './infrastructure/security/JwtTokenService';
import { BcryptPasswordHasher } from './infrastructure/security/BcryptPasswordHasher';
import { GoogleOAuthService } from './infrastructure/security/GoogleOAuthService';

// Application Services
import { AuthService } from './application/services/AuthService';
import { UserService } from './application/services/UserService';
import { FinanceRecordService } from './application/services/FinanceRecordService';
import { DashboardService } from './application/services/DashboardService';

// Controllers
import { AuthController } from './infrastructure/web/controllers/AuthController';
import { UserController } from './infrastructure/web/controllers/UserController';
import { FinanceController } from './infrastructure/web/controllers/FinanceController';
import { DashboardController } from './infrastructure/web/controllers/DashboardController';

export function createAppContainer(): AwilixContainer {
  const container = createContainer({
    injectionMode: InjectionMode.PROXY,
  });

  container.register({
    // ─── Infrastructure (Outbound Adapters) ───
    prismaClient: asFunction(getPrismaClient).singleton(),
    userRepository: asClass(UserPrismaRepository).singleton(),
    financeRecordRepository: asClass(FinanceRecordPrismaRepository).singleton(),
    roleRepository: asClass(RolePrismaRepository).singleton(),
    tokenProvider: asClass(JwtTokenService).singleton(),
    passwordHasher: asClass(BcryptPasswordHasher).singleton(),
    oauthProvider: asClass(GoogleOAuthService).singleton(),

    // ─── Application Services (Inbound Port Implementations) ───
    authService: asClass(AuthService).singleton(),
    userService: asClass(UserService).singleton(),
    financeRecordService: asClass(FinanceRecordService).singleton(),
    dashboardService: asClass(DashboardService).singleton(),

    // ─── Web Controllers ───
    authController: asClass(AuthController).singleton(),
    userController: asClass(UserController).singleton(),
    financeController: asClass(FinanceController).singleton(),
    dashboardController: asClass(DashboardController).singleton(),
  });

  return container;
}
