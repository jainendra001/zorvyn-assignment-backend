import request from 'supertest';
import { setupTestApp, clearDatabase, seedRoles } from '../helpers/setup';

describe('Dashboard API Integration', () => {
  let app: any;
  let prisma: any;
  let adminToken: string;
  let viewerToken: string;
  let adminId: string;
  let viewerId: string;

  beforeAll(async () => {
    const setup = await setupTestApp();
    app = setup.app;
    prisma = setup.prisma;
  });

  beforeEach(async () => {
    await clearDatabase(prisma);
    await seedRoles(prisma);

    // Register Admin
    await request(app).post('/api/v1/auth/register').send({ email: 'admin@finance.com', password: 'Password123!', firstName: 'A', lastName: 'A' });
    const adminUser = await prisma.user.findUnique({ where: { email: 'admin@finance.com' } });
    adminId = adminUser.id;
    const adminRole = await prisma.role.findUnique({ where: { name: 'ADMIN' } });
    await prisma.userRole.deleteMany({ where: { userId: adminId } });
    await prisma.userRole.create({ data: { userId: adminId, roleId: adminRole.id } });
    const adminLoginRes = await request(app).post('/api/v1/auth/login').send({ email: 'admin@finance.com', password: 'Password123!' });
    adminToken = adminLoginRes.body.accessToken;

    // Register Viewer
    await request(app).post('/api/v1/auth/register').send({ email: 'viewer@finance.com', password: 'Password123!', firstName: 'V', lastName: 'V' });
    const viewerUser = await prisma.user.findUnique({ where: { email: 'viewer@finance.com' } });
    viewerId = viewerUser.id;
    const viewerLoginRes = await request(app).post('/api/v1/auth/login').send({ email: 'viewer@finance.com', password: 'Password123!' });
    viewerToken = viewerLoginRes.body.accessToken;

    // Seed data
    await prisma.financialRecord.createMany({
      data: [
        { userId: adminId, amount: 1000, type: 'INCOME', category: 'Salary', date: new Date('2025-01-01') },
        { userId: adminId, amount: 200, type: 'EXPENSE', category: 'Food', date: new Date('2025-01-05') },
        { userId: viewerId, amount: 100, type: 'EXPENSE', category: 'Travel', date: new Date('2025-01-10') },
      ]
    });
  });

  afterAll(async () => {
    await clearDatabase(prisma);
    await prisma.$disconnect();
  });

  describe('GET /api/v1/dashboard/summary', () => {
    it('ADMIN should see summary of all records', async () => {
      const res = await request(app).get('/api/v1/dashboard/summary').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.totalIncome).toBe(1000);
      expect(res.body.totalExpenses).toBe(300); // Admin 200 + Viewer 100
      expect(res.body.netBalance).toBe(700);
      expect(res.body.recordCount).toBe(3);
    });

    it('VIEWER should see summary of own records', async () => {
      const res = await request(app).get('/api/v1/dashboard/summary').set('Authorization', `Bearer ${viewerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.totalIncome).toBe(0);
      expect(res.body.totalExpenses).toBe(100);
      expect(res.body.netBalance).toBe(-100);
      expect(res.body.recordCount).toBe(1);
    });
  });

  describe('GET /api/v1/dashboard/category-totals', () => {
    it('ADMIN should access category totals successfully', async () => {
      const res = await request(app).get('/api/v1/dashboard/category-totals').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('VIEWER should get 403 Forbidden for category totals', async () => {
      const res = await request(app).get('/api/v1/dashboard/category-totals').set('Authorization', `Bearer ${viewerToken}`);
      expect(res.status).toBe(403);
    });
  });
});
