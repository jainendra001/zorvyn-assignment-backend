import { RecordType } from '../types';

export class FinancialRecord {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly amount: number,
    public readonly type: RecordType,
    public readonly category: string,
    public readonly date: string,
    public readonly notes: string | null,
    public readonly deleted: boolean,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}

  isIncome(): boolean {
    return this.type === RecordType.INCOME;
  }

  isExpense(): boolean {
    return this.type === RecordType.EXPENSE;
  }

  isDeleted(): boolean {
    return this.deleted;
  }

  /**
   * Returns signed amount: positive for income, negative for expense.
   */
  signedAmount(): number {
    return this.isExpense() ? -this.amount : this.amount;
  }
}
