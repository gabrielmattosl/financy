import { Prisma, type PrismaClient } from '@prisma/client';
import { AppError, ERROR_CODES, NOT_FOUND_MESSAGE } from '../../lib/errors';
import { logger } from '../../lib/logger';
import { buildTitleKey, type CategoryInputData } from './category.schemas';
import {
  type CategoriesOverview,
  type Category,
  CategoryColor,
  CategoryIcon,
} from './category.types';

const CATEGORY_DUPLICATE_MESSAGE = 'Você já tem uma categoria com esse título.';
const ACCESS_NOT_FOUND_EVENT = 'access.not_found' as const;
const RESOURCE_CATEGORY = 'category' as const;

const PRISMA_ERROR_CODES = {
  UNIQUE_VIOLATION: 'P2002',
  RECORD_NOT_FOUND: 'P2025',
} as const;

const TRANSACTION_SIGN: Record<string, number> = {
  INCOME: 1,
  EXPENSE: -1,
};

const TITLE_COLLATOR = new Intl.Collator('pt-BR', { sensitivity: 'base' });

const CATEGORY_ICON_TO_DB: Record<CategoryIcon, string> = {
  [CategoryIcon.BRIEFCASE_BUSINESS]: 'briefcase-business',
  [CategoryIcon.CAR_FRONT]: 'car-front',
  [CategoryIcon.HEART_PULSE]: 'heart-pulse',
  [CategoryIcon.PIGGY_BANK]: 'piggy-bank',
  [CategoryIcon.SHOPPING_CART]: 'shopping-cart',
  [CategoryIcon.TICKET]: 'ticket',
  [CategoryIcon.TOOL_CASE]: 'tool-case',
  [CategoryIcon.UTENSILS]: 'utensils',
  [CategoryIcon.BAGGAGE_CLAIM]: 'baggage-claim',
  [CategoryIcon.BOOK_OPEN]: 'book-open',
  [CategoryIcon.DUMBBELL]: 'dumbbell',
  [CategoryIcon.GIFT]: 'gift',
  [CategoryIcon.HOUSE]: 'house',
  [CategoryIcon.MAILBOX]: 'mailbox',
  [CategoryIcon.PAW_PRINT]: 'paw-print',
  [CategoryIcon.RECEIPT_TEXT]: 'receipt-text',
};

const DB_TO_CATEGORY_ICON: Record<string, CategoryIcon> = Object.fromEntries(
  Object.entries(CATEGORY_ICON_TO_DB).map(([graphqlValue, dbValue]) => [
    dbValue,
    graphqlValue as CategoryIcon,
  ]),
);

const CATEGORY_COLOR_SET = new Set<string>(Object.values(CategoryColor));

export const CATEGORY_SELECT = {
  id: true,
  title: true,
  description: true,
  icon: true,
  color: true,
} as const;

export interface CategoryRecord {
  id: string;
  title: string;
  description: string | null;
  icon: string;
  color: string;
}

export interface CategoryStats {
  transactionCount: number;
  balanceCents: number;
}

export const EMPTY_CATEGORY_STATS: CategoryStats = {
  transactionCount: 0,
  balanceCents: 0,
};

function isPrismaKnownError(error: unknown, code: string): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
}

function toDbIcon(icon: CategoryIcon): string {
  return CATEGORY_ICON_TO_DB[icon];
}

function fromDbIcon(dbIcon: string): CategoryIcon {
  const icon = DB_TO_CATEGORY_ICON[dbIcon];
  if (!icon) {
    throw new Error(`Ícone de categoria inválido no banco: ${dbIcon}`);
  }

  return icon;
}

function fromDbColor(dbColor: string): CategoryColor {
  if (!CATEGORY_COLOR_SET.has(dbColor)) {
    throw new Error(`Cor de categoria inválida no banco: ${dbColor}`);
  }

  return dbColor as CategoryColor;
}

function throwCategoryNotFound(): never {
  logger.warn(ACCESS_NOT_FOUND_EVENT, { resource: RESOURCE_CATEGORY });
  throw new AppError(ERROR_CODES.NOT_FOUND, NOT_FOUND_MESSAGE);
}

export function toCategoryOutput(record: CategoryRecord, stats: CategoryStats): Category {
  return {
    id: record.id,
    title: record.title,
    description: record.description,
    icon: fromDbIcon(record.icon),
    color: fromDbColor(record.color),
    transactionCount: stats.transactionCount,
    balanceCents: stats.balanceCents,
  };
}

interface CategoryPersistenceData {
  title: string;
  titleKey: string;
  description: string | null;
  icon: string;
  color: CategoryColor;
}

interface GroupedTransactionRow {
  categoryId: string | null;
  type: string;
  _count: { _all: number };
  _sum: { amountCents: number | null };
}

function toCategoryPersistenceData(input: CategoryInputData): CategoryPersistenceData {
  return {
    title: input.title,
    titleKey: buildTitleKey(input.title),
    description: input.description,
    icon: toDbIcon(input.icon),
    color: input.color,
  };
}

function rethrowCategoryPersistenceError(error: unknown): never {
  if (isPrismaKnownError(error, PRISMA_ERROR_CODES.UNIQUE_VIOLATION)) {
    throw new AppError(ERROR_CODES.CATEGORY_DUPLICATE, CATEGORY_DUPLICATE_MESSAGE);
  }

  if (isPrismaKnownError(error, PRISMA_ERROR_CODES.RECORD_NOT_FOUND)) {
    throwCategoryNotFound();
  }

  throw error;
}

function accumulateCategoryStats(rows: GroupedTransactionRow[]): Map<string, CategoryStats> {
  const statsByCategory = new Map<string, CategoryStats>();

  for (const row of rows) {
    if (!row.categoryId) {
      continue;
    }

    const previous = statsByCategory.get(row.categoryId) ?? EMPTY_CATEGORY_STATS;
    const sign = TRANSACTION_SIGN[row.type] ?? 0;
    const sumCents = row._sum.amountCents ?? 0;

    statsByCategory.set(row.categoryId, {
      transactionCount: previous.transactionCount + row._count._all,
      balanceCents: previous.balanceCents + sign * sumCents,
    });
  }

  return statsByCategory;
}

export function compareCategoryTitles(left: string, right: string): number {
  return TITLE_COLLATOR.compare(left, right);
}

function sortCategoriesByTitle(categories: Category[]): Category[] {
  return [...categories].sort((left, right) => compareCategoryTitles(left.title, right.title));
}

function findMostUsedCategory(sortedCategories: Category[]): Category | null {
  return sortedCategories.reduce<Category | null>((best, category) => {
    if (category.transactionCount === 0) {
      return best;
    }

    if (!best || category.transactionCount > best.transactionCount) {
      return category;
    }

    return best;
  }, null);
}

export class CategoryService {
  constructor(private readonly prisma: PrismaClient) {}

  async getCategoryStats(
    userId: string,
    categoryIds: string[],
  ): Promise<Map<string, CategoryStats>> {
    if (categoryIds.length === 0) {
      return new Map();
    }

    const grouped = await this.prisma.transaction.groupBy({
      by: ['categoryId', 'type'],
      where: {
        userId,
        categoryId: { in: categoryIds },
      },
      _count: { _all: true },
      _sum: { amountCents: true },
    });

    return accumulateCategoryStats(grouped);
  }

  async listCategoriesOverview(userId: string): Promise<CategoriesOverview> {
    const [records, totalTransactions] = await Promise.all([
      this.prisma.category.findMany({
        where: { userId },
        select: CATEGORY_SELECT,
      }),
      this.prisma.transaction.count({
        where: { userId },
      }),
    ]);

    const statsByCategory = await this.getCategoryStats(
      userId,
      records.map((record) => record.id),
    );

    const categories = sortCategoriesByTitle(
      records.map((record) =>
        toCategoryOutput(record, statsByCategory.get(record.id) ?? EMPTY_CATEGORY_STATS),
      ),
    );

    return {
      categories,
      totalCategories: categories.length,
      totalTransactions,
      mostUsed: findMostUsedCategory(categories),
    };
  }

  async createCategory(userId: string, input: CategoryInputData): Promise<Category> {
    try {
      const created = await this.prisma.category.create({
        data: {
          ...toCategoryPersistenceData(input),
          userId,
        },
        select: CATEGORY_SELECT,
      });

      return toCategoryOutput(created, EMPTY_CATEGORY_STATS);
    } catch (error) {
      rethrowCategoryPersistenceError(error);
    }
  }

  async updateCategory(userId: string, id: string, input: CategoryInputData): Promise<Category> {
    const existing = await this.prisma.category.findFirst({
      where: { id, userId },
      select: { id: true },
    });

    if (!existing) {
      throwCategoryNotFound();
    }

    try {
      const updated = await this.prisma.category.update({
        where: { id: existing.id },
        data: toCategoryPersistenceData(input),
        select: CATEGORY_SELECT,
      });

      const stats = await this.getCategoryStats(userId, [updated.id]);
      return toCategoryOutput(updated, stats.get(updated.id) ?? EMPTY_CATEGORY_STATS);
    } catch (error) {
      rethrowCategoryPersistenceError(error);
    }
  }

  async deleteCategory(userId: string, id: string): Promise<boolean> {
    const deleted = await this.prisma.category.deleteMany({
      where: { id, userId },
    });

    if (deleted.count === 0) {
      throwCategoryNotFound();
    }

    return true;
  }
}
