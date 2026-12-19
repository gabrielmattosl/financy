// Figma: Style Guide › Tipo de transação (Entrada / Saída)
import { CircleArrowDown, CircleArrowUp, type LucideIcon } from 'lucide-react';

import type { TransactionType } from '@/graphql/types';
import { cn } from '@/lib/utils';

interface TransactionTypeStyle {
  readonly label: string;
  readonly colorClass: string;
  readonly Icon: LucideIcon;
}

const TRANSACTION_TYPE_STYLES: Record<TransactionType, TransactionTypeStyle> = {
  INCOME: {
    label: 'Entrada',
    colorClass: 'text-success',
    Icon: CircleArrowUp,
  },
  EXPENSE: {
    label: 'Saída',
    colorClass: 'text-danger',
    Icon: CircleArrowDown,
  },
};

interface TransactionTypeBadgeProps {
  type: TransactionType;
  className?: string;
}

export function TransactionTypeBadge({ type, className }: TransactionTypeBadgeProps) {
  const { label, colorClass, Icon } = TRANSACTION_TYPE_STYLES[type];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap',
        colorClass,
        className,
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}
