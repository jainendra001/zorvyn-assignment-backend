import { FinancialRecord } from '../../../src/domain/entities/FinancialRecord';
import { RecordType } from '../../../src/domain/types';

describe('FinancialRecord Entity', () => {
  const createRecord = (overrides: any = {}) =>
    new FinancialRecord(
      overrides.id || 'rec-1',
      overrides.userId || 'user-1',
      overrides.amount || 1000,
      overrides.type || RecordType.INCOME,
      overrides.category || 'Salary',
      overrides.date || '2025-01-15',
      overrides.notes || null,
      overrides.deleted || false,
      overrides.createdAt || new Date(),
      overrides.updatedAt || new Date(),
    );

  test('should identify income records', () => {
    const record = createRecord({ type: RecordType.INCOME });
    expect(record.isIncome()).toBe(true);
    expect(record.isExpense()).toBe(false);
  });

  test('should identify expense records', () => {
    const record = createRecord({ type: RecordType.EXPENSE });
    expect(record.isIncome()).toBe(false);
    expect(record.isExpense()).toBe(true);
  });

  test('should return positive signed amount for income', () => {
    const record = createRecord({ type: RecordType.INCOME, amount: 500 });
    expect(record.signedAmount()).toBe(500);
  });

  test('should return negative signed amount for expense', () => {
    const record = createRecord({ type: RecordType.EXPENSE, amount: 300 });
    expect(record.signedAmount()).toBe(-300);
  });

  test('should detect deleted records', () => {
    const active = createRecord({ deleted: false });
    const deleted = createRecord({ deleted: true });
    expect(active.isDeleted()).toBe(false);
    expect(deleted.isDeleted()).toBe(true);
  });
});
