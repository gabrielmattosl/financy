import { MESSAGES } from '@/lib/constants';

export function getDashboardCategoriesEmptyMessage(totalCategories: number): string {
  if (totalCategories <= 0) {
    return MESSAGES.noCategoriesYet;
  }

  return MESSAGES.noCategoriesWithTransactionsYet;
}
