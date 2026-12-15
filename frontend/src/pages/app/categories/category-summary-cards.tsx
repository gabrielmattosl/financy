import { ArrowUpDown, PiggyBank, Tag } from 'lucide-react';

import { Card } from '@/components/ui/card';
import type { Category } from '@/graphql/types';

interface CategorySummaryCardsProps {
  totalCategories: number;
  totalTransactions: number;
  mostUsed: Pick<Category, 'id' | 'title' | 'icon' | 'color'> | null;
}

const EMPTY_MOST_USED_LABEL = '—';

export function CategorySummaryCards({
  totalCategories,
  totalTransactions,
  mostUsed,
}: CategorySummaryCardsProps) {
  return (
    <section aria-label="Resumo de categorias" className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <Card className="gap-3 border border-gray-200 p-6 ring-0">
        <div className="flex items-center gap-3">
          <Tag className="size-5 shrink-0 text-gray-500" aria-hidden="true" />
          <span className="text-xs font-medium tracking-wide text-gray-500 uppercase">
            Total de categorias
          </span>
        </div>
        <p className="text-2xl font-bold text-gray-800 tabular-nums">{totalCategories}</p>
      </Card>

      <Card className="gap-3 border border-gray-200 p-6 ring-0">
        <div className="flex items-center gap-3">
          <ArrowUpDown className="size-5 shrink-0 text-gray-500" aria-hidden="true" />
          <span className="text-xs font-medium tracking-wide text-gray-500 uppercase">
            Total de transações
          </span>
        </div>
        <p className="text-2xl font-bold text-gray-800 tabular-nums">{totalTransactions}</p>
      </Card>

      <Card className="gap-3 border border-gray-200 p-6 ring-0">
        <div className="flex items-center gap-3">
          <PiggyBank className="size-5 shrink-0 text-gray-500" aria-hidden="true" />
          <span className="text-xs font-medium tracking-wide text-gray-500 uppercase">
            Categoria mais utilizada
          </span>
        </div>
        <p className="truncate text-2xl font-bold text-gray-800" title={mostUsed?.title}>
          {mostUsed ? mostUsed.title : EMPTY_MOST_USED_LABEL}
        </p>
      </Card>
    </section>
  );
}
