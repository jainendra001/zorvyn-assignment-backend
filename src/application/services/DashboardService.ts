import { DashboardUseCase } from '../ports/inbound';
import { FinanceRecordRepositoryPort } from '../ports/outbound';
import { DashboardSummaryDto, CategoryTotalDto, TrendDto, RecordResponseDto } from '../dto';
import { DashboardDateRange } from '../../domain/types';
import { User } from '../../domain/entities/User';
import { FinancialRecord } from '../../domain/entities/FinancialRecord';

function toRecordResponse(record: FinancialRecord): RecordResponseDto {
  return {
    id: record.id,
    userId: record.userId,
    amount: record.amount,
    type: record.type,
    category: record.category,
    date: record.date,
    notes: record.notes,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

interface DashboardServiceDeps {
  financeRecordRepository: FinanceRecordRepositoryPort;
}

export class DashboardService implements DashboardUseCase {
  private recordRepo: FinanceRecordRepositoryPort;

  constructor({ financeRecordRepository }: DashboardServiceDeps) {
    this.recordRepo = financeRecordRepository;
  }

  async getSummary(dateRange: DashboardDateRange, requestingUser: User): Promise<DashboardSummaryDto> {
    const userId = requestingUser.canViewAllRecords() ? undefined : requestingUser.id;
    return this.recordRepo.getSummary(userId, dateRange.startDate, dateRange.endDate);
  }

  async getCategoryTotals(
    dateRange: DashboardDateRange,
    type?: string,
    requestingUser?: User,
  ): Promise<CategoryTotalDto[]> {
    const userId = requestingUser?.canViewAllRecords() ? undefined : requestingUser?.id;
    return this.recordRepo.getCategoryTotals(userId, type, dateRange.startDate, dateRange.endDate);
  }

  async getTrends(
    _period: 'monthly' | 'weekly',
    months: number,
    requestingUser?: User,
  ): Promise<TrendDto[]> {
    const userId = requestingUser?.canViewAllRecords() ? undefined : requestingUser?.id;
    const rawTrends = await this.recordRepo.getMonthlyTrends(userId, months);
    return rawTrends.map((t) => ({
      period: t.month,
      income: t.income,
      expense: t.expense,
      net: t.net,
    }));
  }

  async getRecentActivity(limit: number, requestingUser: User): Promise<RecordResponseDto[]> {
    const userId = requestingUser.canViewAllRecords() ? undefined : requestingUser.id;
    const records = await this.recordRepo.getRecentRecords(limit, userId);
    return records.map(toRecordResponse);
  }
}
