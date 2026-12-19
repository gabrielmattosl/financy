// Figma: Modal Nova transação › controle Despesa / Receita
import { CircleArrowDown, CircleArrowUp, type LucideIcon } from 'lucide-react';

import type { TransactionType } from '@/graphql/types';
import { cn } from '@/lib/utils';

interface TypeOption {
  readonly value: TransactionType;
  readonly label: string;
  readonly icon: LucideIcon;
  readonly activeBorderClass: string;
  readonly activeIconClass: string;
}

const TYPE_OPTIONS: readonly TypeOption[] = [
  {
    value: 'EXPENSE',
    label: 'Despesa',
    icon: CircleArrowDown,
    activeBorderClass: 'border-danger',
    activeIconClass: 'text-danger',
  },
  {
    value: 'INCOME',
    label: 'Receita',
    icon: CircleArrowUp,
    activeBorderClass: 'border-success',
    activeIconClass: 'text-success',
  },
];

interface TransactionTypeToggleProps {
  value: TransactionType;
  disabled: boolean;
  onChange: (type: TransactionType) => void;
}

export function TransactionTypeToggle({ value, disabled, onChange }: TransactionTypeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Tipo da transação"
      className="grid grid-cols-2 gap-2 rounded-lg border border-gray-200 p-2"
    >
      {TYPE_OPTIONS.map((option) => {
        const Icon = option.icon;
        const isActive = value === option.value;

        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border text-base font-medium transition-colors focus-visible:ring-2 focus-visible:ring-brand-base focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
              isActive
                ? cn(option.activeBorderClass, 'bg-gray-100 text-gray-800')
                : 'border-transparent bg-transparent text-gray-500 hover:text-gray-700',
            )}
          >
            <Icon
              className={cn('size-4', isActive ? option.activeIconClass : 'text-gray-400')}
              aria-hidden="true"
            />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
