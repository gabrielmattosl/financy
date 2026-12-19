import { ArrowUpDown, type LucideIcon, PiggyBank, Tag } from 'lucide-react';

import { Card } from '@/components/ui/card';
import type { CategoriesOverview } from '@/graphql/types';
import { cn } from '@/lib/utils';

interface CategorySummaryCardsProps {
  totalCategories: number;
  totalTransactions: number;
  mostUsed: CategoriesOverview['mostUsed'];
}

interface SummaryStatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  title?: string;
  tabular?: boolean;
  className?: string;
}

const EMPTY_MOST_USED_LABEL = '—';

function SummaryStatCard({
  icon: Icon,
  label,
  value,
  title,
  tabular = false,
  className,
}: SummaryStatCardProps) {
  return (
    <Card className={cn('gap-3 border border-gray-200 p-6 ring-0', className)}>
      <div className="flex items-center gap-3">
        <Icon className="size-5 shrink-0 text-gray-500" aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide text-gray-500 uppercase">{label}</span>
      </div>
      <p
        className={cn('truncate text-2xl font-bold text-gray-800', tabular && 'tabular-nums')}
        title={title}
      >
        {value}
      </p>
    </Card>
  );
}

export function CategorySummaryCards({
  totalCategories,
  totalTransactions,
  mostUsed,
}: CategorySummaryCardsProps) {
  return (
    <section
      aria-label="Resumo de categorias"
      className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
    >
      <SummaryStatCard icon={Tag} label="Total de categorias" value={totalCategories} tabular />
      <SummaryStatCard
        icon={ArrowUpDown}
        label="Total de transações"
        value={totalTransactions}
        tabular
      />
      <SummaryStatCard
        icon={PiggyBank}
        label="Categoria mais utilizada"
        value={mostUsed ? mostUsed.title : EMPTY_MOST_USED_LABEL}
        title={mostUsed?.title}
        className="md:col-span-2 lg:col-span-1"
      />
    </section>
  );
}
