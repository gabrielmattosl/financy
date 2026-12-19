import { ArrowUpDown, type LucideIcon, Tag } from 'lucide-react';

import { Card } from '@/components/ui/card';
import type { CategoriesOverview } from '@/graphql/types';
import { CATEGORY_COLOR_MAP, CATEGORY_ICON_MAP } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface CategorySummaryCardsProps {
  totalCategories: number;
  totalTransactions: number;
  mostUsed: CategoriesOverview['mostUsed'];
}

interface SummaryStatCardProps {
  icon: LucideIcon;
  iconClassName?: string;
  label: string;
  value: string | number;
  title?: string;
  tabular?: boolean;
  className?: string;
}

const EMPTY_MOST_USED_LABEL = '—';

function SummaryStatCard({
  icon: Icon,
  iconClassName = 'text-gray-700',
  label,
  value,
  title,
  tabular = false,
  className,
}: SummaryStatCardProps) {
  return (
    <Card className={cn('flex-row items-start gap-4 border border-gray-200 p-6 ring-0', className)}>
      <Icon className={cn('mt-1 size-6 shrink-0', iconClassName)} aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1">
        <p
          className={cn('truncate text-2xl font-bold text-gray-800', tabular && 'tabular-nums')}
          title={title}
        >
          {value}
        </p>
        <span className="block text-xs font-medium tracking-wide text-gray-500 uppercase">
          {label}
        </span>
      </div>
    </Card>
  );
}

export function CategorySummaryCards({
  totalCategories,
  totalTransactions,
  mostUsed,
}: CategorySummaryCardsProps) {
  const MostUsedIcon = mostUsed ? CATEGORY_ICON_MAP[mostUsed.icon] : Tag;
  const mostUsedIconClassName = mostUsed
    ? CATEGORY_COLOR_MAP[mostUsed.color].base
    : 'text-gray-700';

  return (
    <section
      aria-label="Resumo de categorias"
      className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
    >
      <SummaryStatCard
        icon={Tag}
        iconClassName="text-gray-700"
        label="Total de categorias"
        value={totalCategories}
        tabular
      />
      <SummaryStatCard
        icon={ArrowUpDown}
        iconClassName="text-purple-base"
        label="Total de transações"
        value={totalTransactions}
        tabular
      />
      <SummaryStatCard
        icon={MostUsedIcon}
        iconClassName={mostUsedIconClassName}
        label="Categoria mais utilizada"
        value={mostUsed ? mostUsed.title : EMPTY_MOST_USED_LABEL}
        title={mostUsed?.title}
        className="md:col-span-2 lg:col-span-1"
      />
    </section>
  );
}
