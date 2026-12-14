import { Prisma, type PrismaClient } from '@prisma/client';
import { formatCivilDate, parseCivilDate } from '../../lib/dates';
import { AppError, ERROR_CODES, NOT_FOUND_MESSAGE } from '../../lib/errors';
import { logger } from '../../lib/logger';
import {
  CATEGORY_SELECT,
  type CategoryRecord,
  type CategoryService,
  type CategoryStats,
  EMPTY_CATEGORY_STATS,
  toCategoryOutput,
} from '../category/category.service';
import { type TransactionInputData, TransactionType } from './transaction.schemas';
import { type Transaction } from './transaction.types';

const ACCESS_NOT_FOUND_EVENT = 'access.not_found' as const;
const RESOURCE_TRANSACTION = 'transaction' as const;
const RESOURCE_CATEGORY = 'category' as const;
const PRISMA_RECORD_NOT_FOUND_CODE = 'P2025' as const;

const TRANSACTION_TYPE_SET = new Set<string>(Object.values(TransactionType));

export const TRANSACTION_SELECT = {
  id: true,
  description: true,
  amountCents: true,
  type: true,
  date: true,
  category: { select: CATEGORY_SELECT },
} as const;

export interface TransactionRecord {
  id: string;
  description: string;
  amountCents: number;
  type: string;
  date: Date;
  category: CategoryRecord | null;
}

interface TransactionPersistenceData {
  description: string;
  amountCents: number;
  type: TransactionType;
  date: Date;
  categoryId: string;
}

function toTransactionPersistenceData(
  input: TransactionInputData,
  categoryId: string,
): TransactionPersistenceData {
  return {
    description: input.description,
    amountCents: input.amountCents,
    type: input.type,
    date: parseCivilDate(input.date),
    categoryId,
  };
}

function fromDbTransactionType(dbType: string): TransactionType {
  if (!TRANSACTION_TYPE_SET.has(dbType)) {
    throw new Error(`Tipo de transação inválido no banco: ${dbType}`);
  }

  return dbType as TransactionType;
}

function isPrismaRecordNotFound(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === PRISMA_RECORD_NOT_FOUND_CODE
  );
}

function throwNotFound(resource: typeof RESOURCE_TRANSACTION | typeof RESOURCE_CATEGORY): never {
  logger.warn(ACCESS_NOT_FOUND_EVENT, { resource });
  throw new AppError(ERROR_CODES.NOT_FOUND, NOT_FOUND_MESSAGE);
}

export function toTransactionOutput(
  record: TransactionRecord,
  statsByCategory: Map<string, CategoryStats>,
): Transaction {
  const category = record.category
    ? toCategoryOutput(
        record.category,
        statsByCategory.get(record.category.id) ?? EMPTY_CATEGORY_STATS,
      )
    : null;

  return {
    id: record.id,
    description: record.description,
    amountCents: record.amountCents,
    type: fromDbTransactionType(record.type),
    date: formatCivilDate(record.date),
    category,
  };
}

export class TransactionService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly categoryService: CategoryService,
  ) {}

  private async ensureUserCategory(userId: string, categoryId: string): Promise<CategoryRecord> {
    const category = await this.prisma.category.findFirst({
      where: { id: categoryId, userId },
      select: CATEGORY_SELECT,
    });

    if (!category) {
      throwNotFound(RESOURCE_CATEGORY);
    }

    return category;
  }

  private async toHydratedTransaction(
    userId: string,
    record: TransactionRecord,
  ): Promise<Transaction> {
    const categoryIds = record.category ? [record.category.id] : [];
    const statsByCategory = await this.categoryService.getCategoryStats(userId, categoryIds);
    return toTransactionOutput(record, statsByCategory);
  }

  async createTransaction(userId: string, input: TransactionInputData): Promise<Transaction> {
    const category = await this.ensureUserCategory(userId, input.categoryId);

    const created = await this.prisma.transaction.create({
      data: {
        ...toTransactionPersistenceData(input, category.id),
        userId,
      },
      select: TRANSACTION_SELECT,
    });

    return this.toHydratedTransaction(userId, created);
  }

  async updateTransaction(
    userId: string,
    id: string,
    input: TransactionInputData,
  ): Promise<Transaction> {
    const existing = await this.prisma.transaction.findFirst({
      where: { id, userId },
      select: { id: true },
    });

    if (!existing) {
      throwNotFound(RESOURCE_TRANSACTION);
    }

    const category = await this.ensureUserCategory(userId, input.categoryId);

    try {
      const updated = await this.prisma.transaction.update({
        where: { id: existing.id },
        data: toTransactionPersistenceData(input, category.id),
        select: TRANSACTION_SELECT,
      });

      return this.toHydratedTransaction(userId, updated);
    } catch (error) {
      if (isPrismaRecordNotFound(error)) {
        throwNotFound(RESOURCE_TRANSACTION);
      }

      throw error;
    }
  }

  async deleteTransaction(userId: string, id: string): Promise<boolean> {
    const deleted = await this.prisma.transaction.deleteMany({
      where: { id, userId },
    });

    if (deleted.count === 0) {
      throwNotFound(RESOURCE_TRANSACTION);
    }

    return true;
  }
}
