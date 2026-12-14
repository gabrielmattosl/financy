import { type PrismaClient } from '@prisma/client';
import { formatCivilDate, parseCivilDate } from '../../lib/dates';
import { AppError, ERROR_CODES } from '../../lib/errors';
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

const NOT_FOUND_MESSAGE = 'Registro não encontrado.';
const ACCESS_NOT_FOUND_EVENT = 'access.not_found' as const;
const RESOURCE_TRANSACTION = 'transaction' as const;
const RESOURCE_CATEGORY = 'category' as const;

const TRANSACTION_TYPE_SET = new Set<string>(Object.values(TransactionType));

const TRANSACTION_SELECT = {
  id: true,
  description: true,
  amountCents: true,
  type: true,
  date: true,
  category: { select: CATEGORY_SELECT },
} as const;

interface TransactionRecord {
  id: string;
  description: string;
  amountCents: number;
  type: string;
  date: Date;
  category: CategoryRecord | null;
}

function fromDbTransactionType(dbType: string): TransactionType {
  if (!TRANSACTION_TYPE_SET.has(dbType)) {
    throw new Error(`Tipo de transação inválido no banco: ${dbType}`);
  }

  return dbType as TransactionType;
}

function throwNotFound(resource: typeof RESOURCE_TRANSACTION | typeof RESOURCE_CATEGORY): never {
  logger.warn(ACCESS_NOT_FOUND_EVENT, { resource });
  throw new AppError(ERROR_CODES.NOT_FOUND, NOT_FOUND_MESSAGE);
}

function toTransactionOutput(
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
        description: input.description,
        amountCents: input.amountCents,
        type: input.type,
        date: parseCivilDate(input.date),
        userId,
        categoryId: category.id,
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

    const updated = await this.prisma.transaction.update({
      where: { id: existing.id },
      data: {
        description: input.description,
        amountCents: input.amountCents,
        type: input.type,
        date: parseCivilDate(input.date),
        categoryId: category.id,
      },
      select: TRANSACTION_SELECT,
    });

    return this.toHydratedTransaction(userId, updated);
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
