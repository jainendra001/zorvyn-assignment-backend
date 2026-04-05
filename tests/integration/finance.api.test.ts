import request from 'supertest';
import { setupTestApp, clearDatabase, seedRoles } from '../helpers/setup';

describe('Finance API Integration', () => {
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
  });

  afterAll(async () => {
    await clearDatabase(prisma);
    await prisma.$disconnect();
  });

  describe('POST /api/v1/records', () => {
    it('should create record if ADMIN', async () => {
      const res = await request(app)
        .post('/api/v1/records')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ amount: 1000, type: 'INCOME', category: 'Salary', date: '2025-01-01' });
      expect(res.status).toBe(201);
      expect(res.body.amount).toBe(1000);
    });

    it('should return 403 if VIEWER creates record', async () => {
      const res = await request(app)
        .post('/api/v1/records')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({ amount: 1000, type: 'INCOME', category: 'Salary', date: '2025-01-01' });
      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/v1/records', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/v1/records')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ amount: 1000, type: 'INCOME', category: 'AdminIncome', date: '2025-01-01' });
      
      // Seed a generic record for viewer manually directly via prisma to sidestep the 403 rule for creating records
      await prisma.financialRecord.create({
        data: { userId: viewerId, amount: 50, type: 'EXPENSE', category: 'ViewerExpense', date: new Date('2025-02-01') },
      });
    });

    it('ADMIN should see all records', async () => {
      const res = await request(app).get('/api/v1/records').set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(2);
    });

    it('VIEWER should see only their own records', async () => {
      const res = await request(app).get('/api/v1/records').set('Authorization', `Bearer ${viewerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].category).toBe('ViewerExpense');
    });
  });
});
