import { PrismaClient } from '@prisma/client';
import { FinanceRecordRepositoryPort } from '../../application/ports/outbound';
import { FinancialRecord } from '../../domain/entities/FinancialRecord';
import { RecordFilterParams, PaginationParams } from '../../domain/types';
import { FinancialRecordMapper } from './mappers';

interface FinanceRecordRepoDeps {
  prismaClient: PrismaClient;
}

export class FinanceRecordPrismaRepository implements FinanceRecordRepositoryPort {
  private prisma: PrismaClient;

  constructor({ prismaClient }: FinanceRecordRepoDeps) {
    this.prisma = prismaClient;
  }

  async findById(id: string): Promise<FinancialRecord | null> {
    const record = await this.prisma.financialRecord.findUnique({ where: { id } });
    return record ? FinancialRecordMapper.toDomain(record) : null;
  }

  async findAll(
    filters: RecordFilterParams,
    pagination: PaginationParams,
    userId?: string,
  ): Promise<{ data: FinancialRecord[]; total: number }> {
    const where: any = { deleted: false };

    if (userId) where.userId = userId;
    if (filters.type) where.type = filters.type;
    if (filters.category) where.category = { contains: filters.category, mode: 'insensitive' };
    if (filters.startDate || filters.endDate) {
      where.date = {};
      if (filters.startDate) where.date.gte = new Date(filters.startDate);
      if (filters.endDate) where.date.lte = new Date(filters.endDate);
    }
    if (filters.search) {
      where.OR = [
        { notes: { contains: filters.search, mode: 'insensitive' } },
        { category: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const orderBy: any = {};
    orderBy[filters.sortBy || 'date'] = filters.sortOrder || 'desc';

    const [data, total] = await Promise.all([
      this.prisma.financialRecord.findMany({
        where,
        skip: (pagination.page - 1) * pagination.limit,
        take: pagination.limit,
        orderBy,
      }),
      this.prisma.financialRecord.count({ where }),
    ]);

    return { data: data.map(FinancialRecordMapper.toDomain), total };
  }

  async create(data: {
    userId: string;
    amount: number;
    type: string;
    category: string;
    date: string;
    notes?: string;
  }): Promise<FinancialRecord> {
    const record = await this.prisma.financialRecord.create({
      data: {
        userId: data.userId,
        amount: data.amount,
        type: data.type,
        category: data.category,
        date: new Date(data.date),
        notes: data.notes || null,
      },
    });
    return FinancialRecordMapper.toDomain(record);
  }

  async update(id: string, data: Partial<{ amount: number; type: string; category: string; date: string; notes: string }>): Promise<FinancialRecord> {
    const updateData: any = { ...data };
    if (data.date) updateData.date = new Date(data.date);

    const record = await this.prisma.financialRecord.update({ where: { id }, data: updateData });
    return FinancialRecordMapper.toDomain(record);
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.financialRecord.update({ where: { id }, data: { deleted: true } });
  }

  async getSummary(userId?: string, startDate?: string, endDate?: string): Promise<{
    totalIncome: number; totalExpenses: number; netBalance: number; recordCount: number;
  }> {
    const where: any = { deleted: false };
    if (userId) where.userId = userId;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    const [incomeResult, expenseResult, countResult] = await Promise.all([
      this.prisma.financialRecord.aggregate({ where: { ...where, type: 'INCOME' }, _sum: { amount: true } }),
      this.prisma.financialRecord.aggregate({ where: { ...where, type: 'EXPENSE' }, _sum: { amount: true } }),
      this.prisma.financialRecord.count({ where }),
    ]);

    const totalIncome = incomeResult._sum.amount || 0;
    const totalExpenses = expenseResult._sum.amount || 0;

    return {
      totalIncome,
      totalExpenses,
      netBalance: totalIncome - totalExpenses,
      recordCount: countResult,
    };
  }

  async getCategoryTotals(userId?: string, type?: string, startDate?: string, endDate?: string): Promise<Array<{ category: string; total: number; count: number }>> {
    const where: any = { deleted: false };
    if (userId) where.userId = userId;
    if (type) where.type = type;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    const groups = await this.prisma.financialRecord.groupBy({
      by: ['category'],
      where,
      _sum: { amount: true },
      _count: { id: true },
      orderBy: { _sum: { amount: 'desc' } },
    });

    return groups.map((g) => ({
      category: g.category,
      total: g._sum.amount || 0,
      count: g._count.id,
    }));
  }

  async getMonthlyTrends(userId?: string, months: number = 12): Promise<Array<{ month: string; income: number; expense: number; net: number }>> {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const where: any = { deleted: false, date: { gte: startDate } };
    if (userId) where.userId = userId;

    const records = await this.prisma.financialRecord.findMany({
      where,
      select: { amount: true, type: true, date: true },
      orderBy: { date: 'asc' },
    });

    // Group by month
    const monthlyMap = new Map<string, { income: number; expense: number }>();
    for (const record of records) {
      const month = record.date.toISOString().substring(0, 7); // YYYY-MM
      const existing = monthlyMap.get(month) || { income: 0, expense: 0 };
      if (record.type === 'INCOME') {
        existing.income += record.amount;
      } else {
        existing.expense += record.amount;
      }
      monthlyMap.set(month, existing);
    }

    return Array.from(monthlyMap.entries()).map(([month, data]) => ({
      month,
      income: Math.round(data.income * 100) / 100,
      expense: Math.round(data.expense * 100) / 100,
      net: Math.round((data.income - data.expense) * 100) / 100,
    }));
  }

  async getRecentRecords(limit: number, userId?: string): Promise<FinancialRecord[]> {
    const where: any = { deleted: false };
    if (userId) where.userId = userId;

    const records = await this.prisma.financialRecord.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return records.map(FinancialRecordMapper.toDomain);
  }
}
