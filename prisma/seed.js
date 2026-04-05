"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Seeding database...');
    // ─── Create Roles ───
    const viewerRole = await prisma.role.upsert({
        where: { name: 'VIEWER' },
        update: {},
        create: { name: 'VIEWER', description: 'Can only view dashboard data and own records' },
    });
    const analystRole = await prisma.role.upsert({
        where: { name: 'ANALYST' },
        update: {},
        create: { name: 'ANALYST', description: 'Can view all records and access insights' },
    });
    const adminRole = await prisma.role.upsert({
        where: { name: 'ADMIN' },
        update: {},
        create: { name: 'ADMIN', description: 'Full management access to records and users' },
    });
    console.log('  ✅ Roles created');
    // ─── Create Users ───
    const adminPasswordHash = await bcryptjs_1.default.hash('Admin123!', 12);
    const analystPasswordHash = await bcryptjs_1.default.hash('Analyst123!', 12);
    const viewerPasswordHash = await bcryptjs_1.default.hash('Viewer123!', 12);
    const adminUser = await prisma.user.upsert({
        where: { email: 'admin@finance.com' },
        update: {},
        create: {
            email: 'admin@finance.com',
            passwordHash: adminPasswordHash,
            firstName: 'Admin',
            lastName: 'User',
            status: 'ACTIVE',
            roles: { create: [{ roleId: adminRole.id }] },
        },
    });
    const analystUser = await prisma.user.upsert({
        where: { email: 'analyst@finance.com' },
        update: {},
        create: {
            email: 'analyst@finance.com',
            passwordHash: analystPasswordHash,
            firstName: 'Analyst',
            lastName: 'User',
            status: 'ACTIVE',
            roles: { create: [{ roleId: analystRole.id }] },
        },
    });
    const viewerUser = await prisma.user.upsert({
        where: { email: 'viewer@finance.com' },
        update: {},
        create: {
            email: 'viewer@finance.com',
            passwordHash: viewerPasswordHash,
            firstName: 'Viewer',
            lastName: 'User',
            status: 'ACTIVE',
            roles: { create: [{ roleId: viewerRole.id }] },
        },
    });
    console.log('  ✅ Users created');
    // ─── Create Financial Records ───
    const categories = ['Salary', 'Freelance', 'Rent', 'Groceries', 'Utilities', 'Entertainment', 'Transport', 'Healthcare', 'Investment', 'Education'];
    const records = [];
    // Generate 30 records spread over the last 6 months
    for (let i = 0; i < 30; i++) {
        const isIncome = i % 3 === 0; // ~10 income, ~20 expense
        const daysAgo = Math.floor(Math.random() * 180);
        const date = new Date();
        date.setDate(date.getDate() - daysAgo);
        date.setHours(0, 0, 0, 0);
        const userId = i < 15 ? adminUser.id : (i < 22 ? analystUser.id : viewerUser.id);
        const category = isIncome
            ? ['Salary', 'Freelance', 'Investment'][i % 3]
            : categories[i % categories.length];
        records.push({
            userId,
            amount: isIncome
                ? Math.round((3000 + Math.random() * 7000) * 100) / 100
                : Math.round((50 + Math.random() * 1500) * 100) / 100,
            type: isIncome ? 'INCOME' : 'EXPENSE',
            category,
            date,
            notes: isIncome
                ? `${category} payment for ${date.toLocaleDateString('en-US', { month: 'long' })}`
                : `${category} expense — ${['weekly', 'monthly', 'one-time'][i % 3]}`,
        });
    }
    for (const record of records) {
        await prisma.financialRecord.create({ data: record });
    }
    console.log(`  ✅ ${records.length} financial records created`);
    // ─── Summary ───
    console.log('\n📋 Seed Summary:');
    console.log('  Roles: VIEWER, ANALYST, ADMIN');
    console.log('  Users:');
    console.log('    admin@finance.com    / Admin123!   (ADMIN)');
    console.log('    analyst@finance.com  / Analyst123! (ANALYST)');
    console.log('    viewer@finance.com   / Viewer123!  (VIEWER)');
    console.log(`  Financial Records: ${records.length}`);
    console.log('\n✨ Seeding complete!');
}
main()
    .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map