import { ChevronRight, Tag } from 'lucide-react';
import { Link } from 'react-router';

import { CategoryTag } from '@/components/category-tag';
import { Card } from '@/components/ui/card';
import type { DashboardCategorySummary } from '@/graphql/types';
import { ROUTES } from '@/lib/constants';
import { formatItemCount, formatSignedCurrency } from '@/lib/format';
import { cn } from '@/lib/utils';

import {
  type BalanceTone,
  getBalanceTone,
  getDashboardCategoriesEmptyMessage,
} from './dashboard-helpers';

const BALANCE_TONE_CLASS: Record<BalanceTone, string> = {
  positive: 'text-success',
  negative: 'text-danger',
  neutral: 'text-gray-500',
};

interface DashboardCategoriesSummaryProps {
  categories: DashboardCategorySummary[];
  totalCategories: number;
}

export function DashboardCategoriesSummary({
  categories,
  totalCategories,
}: DashboardCategoriesSummaryProps) {
  const hasCategoriesWithTransactions = categories.length > 0;
  const emptyMessage = getDashboardCategoriesEmptyMessage(totalCategories);

  return (
    <Card className="gap-0 overflow-hidden border border-gray-200 p-0 ring-0">
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <h2 className="text-xs font-medium tracking-wider text-gray-500 uppercase">Categorias</h2>
        <Link
          to={ROUTES.categories}
          className="text-brand-base hover:text-brand-dark focus-visible:ring-brand-base inline-flex items-center gap-1 rounded text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
        >
          Gerenciar
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {hasCategoriesWithTransactions ? (
        <ul className="divide-y divide-gray-200">
          {categories.map((category) => {
            const balanceTone = getBalanceTone(category.balanceCents);

            return (
              <li key={category.id} className="flex items-center justify-between gap-3 px-6 py-4">
                <div className="min-w-0">
                  <CategoryTag title={category.title} color={category.color} />
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-xs whitespace-nowrap text-gray-500 tabular-nums">
                    {formatItemCount(category.transactionCount)}
                  </span>
                  <span
                    className={cn(
                      'min-w-24 text-right text-sm font-semibold whitespace-nowrap tabular-nums',
                      BALANCE_TONE_CLASS[balanceTone],
                    )}
                  >
                    {formatSignedCurrency(category.balanceCents)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-gray-100">
            <Tag className="size-6 text-gray-500" aria-hidden="true" />
          </div>
          <p className="text-sm text-gray-500">{emptyMessage}</p>
          {totalCategories <= 0 && (
            <Link
              to={ROUTES.categories}
              className="text-brand-base hover:text-brand-dark focus-visible:ring-brand-base text-sm font-medium underline underline-offset-2 focus-visible:ring-2 focus-visible:outline-none"
            >
              Criar categoria
            </Link>
          )}
        </div>
      )}
    </Card>
  );
}
