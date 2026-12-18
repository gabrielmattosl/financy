import {
  ChevronRight,
  CircleArrowDown,
  CircleArrowUp,
  type LucideIcon,
  Plus,
  ReceiptText,
} from 'lucide-react';
import { Link } from 'react-router';

import { CategoryIcon } from '@/components/category-icon';
import { CategoryTag } from '@/components/category-tag';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { UncategorizedIcon, UncategorizedTag } from '@/components/uncategorized-tag';
import type { Transaction, TransactionType } from '@/graphql/types';
import { MESSAGES, ROUTES } from '@/lib/constants';
import { formatCivilDate, formatTransactionAmount } from '@/lib/format';
import { cn } from '@/lib/utils';

interface AmountVisualStyle {
  readonly colorClass: string;
  readonly Icon: LucideIcon;
}

const AMOUNT_STYLE_BY_TYPE: Record<TransactionType, AmountVisualStyle> = {
  INCOME: {
    colorClass: 'text-success',
    Icon: CircleArrowUp,
  },
  EXPENSE: {
    colorClass: 'text-danger',
    Icon: CircleArrowDown,
  },
};

interface DashboardRecentTransactionsProps {
  transactions: Transaction[];
  onCreateTransaction: () => void;
}

export function DashboardRecentTransactions({
  transactions,
  onCreateTransaction,
}: DashboardRecentTransactionsProps) {
  const hasTransactions = transactions.length > 0;

  return (
    <Card className="gap-0 overflow-hidden border border-gray-200 p-0 ring-0">
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <h2 className="text-xs font-medium tracking-wider text-gray-500 uppercase">
          Transações recentes
        </h2>
        <Link
          to={ROUTES.transactions}
          className="text-brand-base hover:text-brand-dark focus-visible:ring-brand-base inline-flex items-center gap-1 rounded text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
        >
          Ver todas
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {hasTransactions ? (
        <>
          <ul className="divide-y divide-gray-200">
            {transactions.map((transaction) => {
              const { colorClass, Icon } = AMOUNT_STYLE_BY_TYPE[transaction.type];

              return (
                <li
                  key={transaction.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    {transaction.category ? (
                      <CategoryIcon
                        icon={transaction.category.icon}
                        color={transaction.category.color}
                      />
                    ) : (
                      <UncategorizedIcon />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-800">
                        {transaction.description}
                      </p>
                      <p className="text-xs text-gray-500 tabular-nums">
                        {formatCivilDate(transaction.date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {transaction.category ? (
                      <CategoryTag
                        title={transaction.category.title}
                        color={transaction.category.color}
                      />
                    ) : (
                      <UncategorizedTag />
                    )}

                    <div
                      className={cn(
                        'inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap tabular-nums',
                        colorClass,
                      )}
                    >
                      <span>
                        {formatTransactionAmount(transaction.amountCents, transaction.type)}
                      </span>
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="border-t border-gray-200 px-6 py-4 text-center">
            <Button
              type="button"
              variant="ghost"
              onClick={onCreateTransaction}
              className="text-brand-base hover:text-brand-dark h-auto px-2 py-1 text-sm font-medium hover:bg-transparent"
            >
              <Plus className="size-4" aria-hidden="true" />
              Nova transação
            </Button>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-gray-100">
            <ReceiptText className="size-6 text-gray-500" aria-hidden="true" />
          </div>
          <p className="text-sm text-gray-500">{MESSAGES.noTransactionsYet}</p>
          <Button type="button" className="h-10" onClick={onCreateTransaction}>
            <Plus className="size-4" aria-hidden="true" />
            Nova transação
          </Button>
        </div>
      )}
    </Card>
  );
}
