import { describe, expect, it } from 'vitest';
import {
  transactionFilterSchema,
  transactionPageArgSchema,
  TransactionType,
} from '../../src/modules/transaction/transaction.schemas';

describe('Validação de filtros e paginação de transações (transaction.schemas)', () => {
  describe('transactionPageArgSchema', () => {
    it.each([1, 2, 50])('aceita página válida %i', (page) => {
      const result = transactionPageArgSchema.safeParse(page);
      expect(result.success).toBe(true);
    });

    it.each([0, -1, -10])('rejeita página inválida %i com caso de controle', (page) => {
      expect(transactionPageArgSchema.safeParse(1).success).toBe(true);
      expect(transactionPageArgSchema.safeParse(page).success).toBe(false);
    });
  });

  describe('transactionFilterSchema', () => {
    it('aceita filtro ausente ou vazio', () => {
      expect(transactionFilterSchema.safeParse(undefined).success).toBe(true);
      expect(transactionFilterSchema.safeParse({}).success).toBe(true);
    });

    it('trata search vazio ou só espaços como undefined e aceita até 100 caracteres', () => {
      const empty = transactionFilterSchema.safeParse({ search: '   ' });
      expect(empty.success).toBe(true);
      if (empty.success) {
        expect(empty.data.search).toBeUndefined();
      }

      const max = transactionFilterSchema.safeParse({ search: `  ${'a'.repeat(100)}  ` });
      expect(max.success).toBe(true);
      if (max.success) {
        expect(max.data.search).toBe('a'.repeat(100));
      }
    });

    it('rejeita search com mais de 100 caracteres com caso de controle', () => {
      expect(transactionFilterSchema.safeParse({ search: 'a'.repeat(100) }).success).toBe(true);
      expect(transactionFilterSchema.safeParse({ search: 'a'.repeat(101) }).success).toBe(false);
    });

    it('rejeita uncategorized: true combinado com categoryId com caso de controle', () => {
      expect(
        transactionFilterSchema.safeParse({ uncategorized: true, categoryId: undefined }).success,
      ).toBe(true);
      expect(
        transactionFilterSchema.safeParse({ uncategorized: false, categoryId: 'cat-1' }).success,
      ).toBe(true);
      expect(
        transactionFilterSchema.safeParse({ uncategorized: true, categoryId: 'cat-1' }).success,
      ).toBe(false);
    });

    it.each([
      ['só month', { month: 12 }],
      ['só year', { year: 2026 }],
      ['month 0', { month: 0, year: 2026 }],
      ['month 13', { month: 13, year: 2026 }],
      ['year 1999', { month: 1, year: 1999 }],
      ['year 2101', { month: 1, year: 2101 }],
    ])('rejeita período inválido (%s) com caso de controle', (_label, filter) => {
      expect(transactionFilterSchema.safeParse({ month: 12, year: 2026 }).success).toBe(true);
      expect(transactionFilterSchema.safeParse(filter).success).toBe(false);
    });

    it('aceita combinação válida de todos os filtros compatíveis', () => {
      const result = transactionFilterSchema.safeParse({
        search: 'Almoço',
        type: TransactionType.EXPENSE,
        categoryId: 'cat-1',
        month: 12,
        year: 2026,
      });
      expect(result.success).toBe(true);
    });
  });
});
