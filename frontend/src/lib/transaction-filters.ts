import { z } from 'zod';

import type { TransactionFilter, TransactionType } from '@/graphql/types';

export const TRANSACTION_FILTERS_STORAGE_KEY = 'financy.transactionFilters';
export const FILTER_ALL_VALUE = 'ALL';
export const FILTER_UNCATEGORIZED_VALUE = 'UNCATEGORIZED';
export const MAX_SEARCH_LENGTH = 100;

const MIN_MONTH = 1;
const MAX_MONTH = 12;
const MIN_YEAR = 2000;
const MAX_YEAR = 2100;
const YEARS_BEFORE_CURRENT = 10;
const YEARS_AFTER_CURRENT = 1;

export type TransactionTypeFilter = typeof FILTER_ALL_VALUE | TransactionType;
export type TransactionCategoryFilter =
  typeof FILTER_ALL_VALUE | typeof FILTER_UNCATEGORIZED_VALUE | string;

export interface TransactionFiltersState {
  search: string;
  type: TransactionTypeFilter;
  category: TransactionCategoryFilter;
  month: number | null;
  year: number | null;
  page: number;
}

export const MONTH_OPTIONS = [
  { value: 1, label: 'Janeiro' },
  { value: 2, label: 'Fevereiro' },
  { value: 3, label: 'Março' },
  { value: 4, label: 'Abril' },
  { value: 5, label: 'Maio' },
  { value: 6, label: 'Junho' },
  { value: 7, label: 'Julho' },
  { value: 8, label: 'Agosto' },
  { value: 9, label: 'Setembro' },
  { value: 10, label: 'Outubro' },
  { value: 11, label: 'Novembro' },
  { value: 12, label: 'Dezembro' },
] as const;

const transactionFiltersSchema = z
  .object({
    search: z.string().max(MAX_SEARCH_LENGTH),
    type: z.enum([FILTER_ALL_VALUE, 'INCOME', 'EXPENSE']),
    category: z.string().min(1),
    month: z.number().int().min(MIN_MONTH).max(MAX_MONTH).nullable(),
    year: z.number().int().min(MIN_YEAR).max(MAX_YEAR).nullable(),
    page: z.number().int().min(1),
  })
  .refine((data) => (data.month === null) === (data.year === null));

const storedTransactionFiltersSchema = z.object({
  userId: z.string().min(1),
  filters: transactionFiltersSchema,
});

export function getYearOptions(currentYear = new Date().getFullYear()): number[] {
  const years: number[] = [];
  const start = currentYear - YEARS_BEFORE_CURRENT;
  const end = currentYear + YEARS_AFTER_CURRENT;

  for (let year = end; year >= start; year -= 1) {
    years.push(year);
  }

  return years;
}

export function getCurrentPeriod(now = new Date()): { month: number; year: number } {
  return {
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };
}

export function getDefaultTransactionFilters(now = new Date()): TransactionFiltersState {
  const { month, year } = getCurrentPeriod(now);

  return {
    search: '',
    type: FILTER_ALL_VALUE,
    category: FILTER_ALL_VALUE,
    month,
    year,
    page: 1,
  };
}

export function resolveValidCategoryFilter(
  filters: TransactionFiltersState,
  validCategoryIds: ReadonlySet<string>,
): TransactionFiltersState {
  if (
    filters.category === FILTER_ALL_VALUE ||
    filters.category === FILTER_UNCATEGORIZED_VALUE ||
    validCategoryIds.has(filters.category)
  ) {
    return filters;
  }

  return { ...filters, category: FILTER_ALL_VALUE, page: 1 };
}

export function getClearedTransactionFilters(): TransactionFiltersState {
  return {
    search: '',
    type: FILTER_ALL_VALUE,
    category: FILTER_ALL_VALUE,
    month: null,
    year: null,
    page: 1,
  };
}

export function readTransactionFilters(
  userId: string | null | undefined,
  now = new Date(),
): TransactionFiltersState {
  if (!userId) {
    return getDefaultTransactionFilters(now);
  }

  const raw = sessionStorage.getItem(TRANSACTION_FILTERS_STORAGE_KEY);

  if (!raw) {
    return getDefaultTransactionFilters(now);
  }

  try {
    const parsed = storedTransactionFiltersSchema.safeParse(JSON.parse(raw));

    if (parsed.success && parsed.data.userId === userId) {
      return parsed.data.filters;
    }
  } catch {
    // Valor inválido no sessionStorage cai no padrão.
  }

  return getDefaultTransactionFilters(now);
}

export function writeTransactionFilters(userId: string, filters: TransactionFiltersState): void {
  if (!userId) {
    return;
  }

  sessionStorage.setItem(TRANSACTION_FILTERS_STORAGE_KEY, JSON.stringify({ userId, filters }));
}

export function clearTransactionFilters(): void {
  sessionStorage.removeItem(TRANSACTION_FILTERS_STORAGE_KEY);
}

export function hasActiveTransactionFilters(filters: TransactionFiltersState): boolean {
  return (
    filters.search.trim().length > 0 ||
    filters.type !== FILTER_ALL_VALUE ||
    filters.category !== FILTER_ALL_VALUE ||
    filters.month !== null ||
    filters.year !== null
  );
}

export function buildTransactionFilterVariable(
  filters: TransactionFiltersState,
): TransactionFilter | undefined {
  const filter: TransactionFilter = {};
  const trimmedSearch = filters.search.trim();

  if (trimmedSearch.length > 0) {
    filter.search = trimmedSearch;
  }

  if (filters.type !== FILTER_ALL_VALUE) {
    filter.type = filters.type;
  }

  if (filters.category === FILTER_UNCATEGORIZED_VALUE) {
    filter.uncategorized = true;
  } else if (filters.category !== FILTER_ALL_VALUE) {
    filter.categoryId = filters.category;
  }

  if (filters.month !== null && filters.year !== null) {
    filter.month = filters.month;
    filter.year = filters.year;
  }

  if (Object.keys(filter).length === 0) {
    return undefined;
  }

  return filter;
}
