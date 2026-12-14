import { Prisma, type PrismaClient } from '@prisma/client';
import { formatCivilDate, monthRange, parseCivilDate } from '../../lib/dates';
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
import {
  TRANSACTION_PAGE_SIZE,
  type TransactionFilterData,
  type TransactionInputData,
  TransactionType,
} from './transaction.schemas';
import { type Transaction, type TransactionPage } from './transaction.types';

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

export const TRANSACTION_LIST_ORDER_BY: Prisma.TransactionOrderByWithRelationInput[] = [
  { date: 'desc' },
  { createdAt: 'desc' },
];

function buildTransactionWhere(
  userId: string,
  filter: TransactionFilterData,
): Prisma.TransactionWhereInput {
  const where: Prisma.TransactionWhereInput = { userId };

  if (filter.search !== undefined) {
    where.description = { contains: filter.search };
  }

  if (filter.type !== undefined) {
    where.type = filter.type;
  }

  if (filter.uncategorized === true) {
    where.categoryId = null;
  } else if (filter.categoryId !== undefined) {
    where.categoryId = filter.categoryId;
  }

  if (filter.month !== undefined && filter.year !== undefined) {
    where.date = monthRange(filter.month, filter.year);
  }

  return where;
}

function extractUniqueCategoryIds(records: TransactionRecord[]): string[] {
  const uniqueIds = new Set<string>();

  for (const record of records) {
    if (record.category) {
      uniqueIds.add(record.category.id);
    }
  }

  return Array.from(uniqueIds);
}

function calculateTotalPages(total: number, pageSize: number): number {
  if (total === 0) {
    return 0;
  }

  return Math.ceil(total / pageSize);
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

  async hydrateTransactions(userId: string, records: TransactionRecord[]): Promise<Transaction[]> {
    if (records.length === 0) {
      return [];
    }

    const categoryIds = extractUniqueCategoryIds(records);
    const statsByCategory = await this.categoryService.getCategoryStats(userId, categoryIds);
    return records.map((record) => toTransactionOutput(record, statsByCategory));
  }

  private async toHydratedTransaction(
    userId: string,
    record: TransactionRecord,
  ): Promise<Transaction> {
    const [hydrated] = await this.hydrateTransactions(userId, [record]);
    return hydrated;
  }

  async listTransactions(
    userId: string,
    filter: TransactionFilterData,
    page: number,
  ): Promise<TransactionPage> {
    const where = buildTransactionWhere(userId, filter);
    const skip = (page - 1) * TRANSACTION_PAGE_SIZE;

    const [records, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        orderBy: TRANSACTION_LIST_ORDER_BY,
        skip,
        take: TRANSACTION_PAGE_SIZE,
        select: TRANSACTION_SELECT,
      }),
      this.prisma.transaction.count({ where }),
    ]);

    const items = await this.hydrateTransactions(userId, records);

    return {
      items,
      total,
      page,
      pageSize: TRANSACTION_PAGE_SIZE,
      totalPages: calculateTotalPages(total, TRANSACTION_PAGE_SIZE),
    };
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
