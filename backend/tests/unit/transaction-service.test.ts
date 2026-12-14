import { Prisma, type PrismaClient } from '@prisma/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppError, ERROR_CODES, NOT_FOUND_MESSAGE } from '../../src/lib/errors';
import { logger } from '../../src/lib/logger';
import { type CategoryService } from '../../src/modules/category/category.service';
import { TransactionType } from '../../src/modules/transaction/transaction.schemas';
import { TransactionService } from '../../src/modules/transaction/transaction.service';

const VALID_INPUT = {
  description: 'Almoço',
  amountCents: 3500,
  type: TransactionType.EXPENSE,
  date: '2026-12-14',
  categoryId: 'cat-1',
};

function createMockPrisma(updateImplementation: () => Promise<unknown>): PrismaClient {
  return {
    transaction: {
      findFirst: vi.fn().mockResolvedValue({ id: 'tx-1' }),
      update: vi.fn().mockImplementation(updateImplementation),
    },
    category: {
      findFirst: vi.fn().mockResolvedValue({
        id: 'cat-1',
        title: 'Alimentação',
        description: null,
        icon: 'utensils',
        color: 'ORANGE',
      }),
    },
  } as unknown as PrismaClient;
}

describe('TransactionService.updateTransaction (tratamento de erros do Prisma)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('converte P2025 no update em NOT_FOUND e registra log access.not_found', async () => {
    const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
    const p2025Error = new Prisma.PrismaClientKnownRequestError('Record not found', {
      code: 'P2025',
      clientVersion: '6.19.3',
    });
    const prisma = createMockPrisma(() => Promise.reject(p2025Error));
    const categoryService = {
      getCategoryStats: vi.fn().mockResolvedValue(new Map()),
    } as unknown as CategoryService;
    const service = new TransactionService(prisma, categoryService);

    await expect(service.updateTransaction('user-1', 'tx-1', VALID_INPUT)).rejects.toSatisfy(
      (error: unknown) =>
        error instanceof AppError &&
        error.code === ERROR_CODES.NOT_FOUND &&
        error.message === NOT_FOUND_MESSAGE,
    );
    expect(warnSpy).toHaveBeenCalledWith('access.not_found', { resource: 'transaction' });
  });

  it('relança outros erros do update sem converter em NOT_FOUND', async () => {
    const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
    const unexpectedError = new Error('falha de conexão');
    const prisma = createMockPrisma(() => Promise.reject(unexpectedError));
    const categoryService = {
      getCategoryStats: vi.fn().mockResolvedValue(new Map()),
    } as unknown as CategoryService;
    const service = new TransactionService(prisma, categoryService);

    await expect(service.updateTransaction('user-1', 'tx-1', VALID_INPUT)).rejects.toBe(
      unexpectedError,
    );
    expect(warnSpy).not.toHaveBeenCalled();
  });
});
