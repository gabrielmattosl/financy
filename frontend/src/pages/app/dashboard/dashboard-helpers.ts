import { MESSAGES } from '@/lib/constants';

export type BalanceTone = 'positive' | 'negative' | 'neutral';

export function getBalanceTone(cents: number): BalanceTone {
  if (cents > 0) {
    return 'positive';
  }

  if (cents < 0) {
    return 'negative';
  }

  return 'neutral';
}

export function getDashboardCategoriesEmptyMessage(totalCategories: number): string {
  if (totalCategories <= 0) {
    return MESSAGES.noCategoriesYet;
  }

  return MESSAGES.noCategoriesWithTransactionsYet;
}
