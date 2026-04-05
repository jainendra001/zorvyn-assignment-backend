import { AwilixContainer } from 'awilix';
import { PrismaClient } from '@prisma/client';
import express from 'express';
import { createAppContainer } from '../../src/container';
import { createApp } from '../../src/app';

export async function setupTestApp(): Promise<{ app: express.Application; container: AwilixContainer; prisma: PrismaClient }> {
  // Initialize DI container
  const container = createAppContainer();
  
  // Resolve prisma client
  const prisma = container.resolve<PrismaClient>('prismaClient');
  
  // Create Express app
  const app = createApp(container);
  
  return { app, container, prisma };
}

export async function clearDatabase(prisma: PrismaClient): Promise<void> {
  // Delete all data. Order matters due to foreign keys, but we can also rely on cascade
  // or use $transaction.
  await prisma.userRole.deleteMany();
  await prisma.financialRecord.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();
}

export async function seedRoles(prisma: PrismaClient): Promise<void> {
  await prisma.role.createMany({
    data: [
      { name: 'VIEWER', description: 'Viewer' },
      { name: 'ANALYST', description: 'Analyst' },
      { name: 'ADMIN', description: 'Admin' },
    ],
    skipDuplicates: true,
  });
}
