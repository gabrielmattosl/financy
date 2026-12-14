import { type PrismaClient } from '@prisma/client';
import { monthRange } from '../../lib/dates';
import {
  CATEGORY_SELECT,
  type CategoryService,
  compareCategoryTitles,
  EMPTY_CATEGORY_STATS,
  toCategoryOutput,
} from '../category/category.service';
import {
  toTransactionOutput,
  TRANSACTION_LIST_ORDER_BY,
  TRANSACTION_SELECT,
} from '../transaction/transaction.service';
import { TransactionType } from '../transaction/transaction.schemas';
import { type DashboardSummary } from './dashboard.types';

const DASHBOARD_RECENT_LIMIT = 5;
const DASHBOARD_CATEGORIES_LIMIT = 5;

interface GroupedTypeTotalRow {
  type: string;
  _sum: { amountCents: number | null };
}

interface TypeTotals {
  incomeCents: number;
  expenseCents: number;
}

function sumTotalsByType(rows: GroupedTypeTotalRow[]): TypeTotals {
  let incomeCents = 0;
  let expenseCents = 0;

  for (const row of rows) {
    const amount = row._sum.amountCents ?? 0;
    if (row.type === TransactionType.INCOME) {
      incomeCents += amount;
    } else if (row.type === TransactionType.EXPENSE) {
      expenseCents += amount;
    }
  }

  return { incomeCents, expenseCents };
}

export class DashboardService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly categoryService: CategoryService,
  ) {}

  async getSummary(userId: string, month: number, year: number): Promise<DashboardSummary> {
    const range = monthRange(month, year);

    const [allGrouped, monthGrouped, recentRecords, categoryRecords] = await Promise.all([
      this.prisma.transaction.groupBy({
        by: ['type'],
        where: { userId },
        _sum: { amountCents: true },
      }),
      this.prisma.transaction.groupBy({
        by: ['type'],
        where: { userId, date: range },
        _sum: { amountCents: true },
      }),
      this.prisma.transaction.findMany({
        where: { userId },
        orderBy: TRANSACTION_LIST_ORDER_BY,
        take: DASHBOARD_RECENT_LIMIT,
        select: TRANSACTION_SELECT,
      }),
      this.prisma.category.findMany({
        where: { userId },
        select: CATEGORY_SELECT,
      }),
    ]);

    const statsByCategory = await this.categoryService.getCategoryStats(
      userId,
      categoryRecords.map((record) => record.id),
    );

    const allTotals = sumTotalsByType(allGrouped);
    const monthTotals = sumTotalsByType(monthGrouped);

    const recent = recentRecords.map((record) => toTransactionOutput(record, statsByCategory));

    const categories = categoryRecords
      .map((record) =>
        toCategoryOutput(record, statsByCategory.get(record.id) ?? EMPTY_CATEGORY_STATS),
      )
      .filter((category) => category.transactionCount > 0)
      .sort(
        (left, right) =>
          right.transactionCount - left.transactionCount ||
          compareCategoryTitles(left.title, right.title),
      )
      .slice(0, DASHBOARD_CATEGORIES_LIMIT);

    return {
      balanceCents: allTotals.incomeCents - allTotals.expenseCents,
      monthIncomeCents: monthTotals.incomeCents,
      monthExpenseCents: monthTotals.expenseCents,
      recent,
      categories,
    };
  }
}
