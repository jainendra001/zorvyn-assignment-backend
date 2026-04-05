import { FinanceRecordUseCase } from '../ports/inbound';
import { FinanceRecordRepositoryPort } from '../ports/outbound';
import { CreateRecordDto, UpdateRecordDto, RecordResponseDto } from '../dto';
import { PaginatedResult, PaginationParams, RecordFilterParams } from '../../domain/types';
import { NotFoundError, ForbiddenError } from '../../domain/errors';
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

interface FinanceRecordServiceDeps {
  financeRecordRepository: FinanceRecordRepositoryPort;
}

export class FinanceRecordService implements FinanceRecordUseCase {
  private recordRepo: FinanceRecordRepositoryPort;

  constructor({ financeRecordRepository }: FinanceRecordServiceDeps) {
    this.recordRepo = financeRecordRepository;
  }

  async createRecord(dto: CreateRecordDto, userId: string): Promise<RecordResponseDto> {
    const record = await this.recordRepo.create({
      userId,
      amount: dto.amount,
      type: dto.type,
      category: dto.category,
      date: dto.date,
      notes: dto.notes,
    });
    return toRecordResponse(record);
  }

  async getRecordById(id: string, requestingUser: User): Promise<RecordResponseDto> {
    const record = await this.recordRepo.findById(id);
    if (!record || record.isDeleted()) {
      throw new NotFoundError('FinancialRecord', id);
    }

    // Scope check: viewers can only see own records
    if (!requestingUser.canViewAllRecords() && record.userId !== requestingUser.id) {
      throw new ForbiddenError('You can only view your own records.');
    }

    return toRecordResponse(record);
  }

  async listRecords(
    filters: RecordFilterParams,
    pagination: PaginationParams,
    requestingUser: User,
  ): Promise<PaginatedResult<RecordResponseDto>> {
    // Scope: viewers see only own records, analyst/admin see all
    const userId = requestingUser.canViewAllRecords() ? undefined : requestingUser.id;

    const { data, total } = await this.recordRepo.findAll(filters, pagination, userId);
    const totalPages = Math.ceil(total / pagination.limit);

    return {
      data: data.map(toRecordResponse),
      meta: {
        page: pagination.page,
        limit: pagination.limit,
        totalItems: total,
        totalPages,
        hasNextPage: pagination.page < totalPages,
        hasPreviousPage: pagination.page > 1,
      },
    };
  }

  async updateRecord(id: string, dto: UpdateRecordDto, _requestingUser: User): Promise<RecordResponseDto> {
    const existing = await this.recordRepo.findById(id);
    if (!existing || existing.isDeleted()) {
      throw new NotFoundError('FinancialRecord', id);
    }

    const updated = await this.recordRepo.update(id, {
      ...(dto.amount !== undefined && { amount: dto.amount }),
      ...(dto.type && { type: dto.type }),
      ...(dto.category && { category: dto.category }),
      ...(dto.date && { date: dto.date }),
      ...(dto.notes !== undefined && { notes: dto.notes }),
    });

    return toRecordResponse(updated);
  }

  async deleteRecord(id: string, _requestingUser: User): Promise<void> {
    const existing = await this.recordRepo.findById(id);
    if (!existing || existing.isDeleted()) {
      throw new NotFoundError('FinancialRecord', id);
    }

    await this.recordRepo.softDelete(id);
  }
}
