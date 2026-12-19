import { CircleArrowDown, CircleArrowUp, type LucideIcon, Wallet } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { formatCurrency } from '@/lib/format';
import { cn } from '@/lib/utils';

interface DashboardSummaryCardsProps {
  balanceCents: number;
  monthIncomeCents: number;
  monthExpenseCents: number;
}

interface DashboardStatCardProps {
  icon: LucideIcon;
  iconClassName: string;
  label: string;
  value: string;
  className?: string;
}

function DashboardStatCard({
  icon: Icon,
  iconClassName,
  label,
  value,
  className,
}: DashboardStatCardProps) {
  return (
    <Card className={cn('gap-3 border border-gray-200 p-6 ring-0', className)}>
      <div className="flex items-center gap-3">
        <Icon className={cn('size-5 shrink-0', iconClassName)} aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide text-gray-500 uppercase">{label}</span>
      </div>
      <p className="truncate text-2xl font-bold text-gray-800 tabular-nums" title={value}>
        {value}
      </p>
    </Card>
  );
}

export function DashboardSummaryCards({
  balanceCents,
  monthIncomeCents,
  monthExpenseCents,
}: DashboardSummaryCardsProps) {
  return (
    <section
      aria-label="Resumo financeiro"
      className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
    >
      <DashboardStatCard
        icon={Wallet}
        iconClassName="text-purple-base"
        label="Saldo total"
        value={formatCurrency(balanceCents)}
      />
      <DashboardStatCard
        icon={CircleArrowUp}
        iconClassName="text-success"
        label="Receitas do mês"
        value={formatCurrency(monthIncomeCents)}
      />
      <DashboardStatCard
        icon={CircleArrowDown}
        iconClassName="text-danger"
        label="Despesas do mês"
        value={formatCurrency(monthExpenseCents)}
        className="md:col-span-2 lg:col-span-1"
      />
    </section>
  );
}
