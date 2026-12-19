import { SquarePen, Trash } from 'lucide-react';

import { CategoryIcon } from '@/components/category-icon';
import { CategoryTag } from '@/components/category-tag';
import { TransactionTypeBadge } from '@/components/transaction-type-badge';
import { Button } from '@/components/ui/button';
import { UncategorizedIcon, UncategorizedTag } from '@/components/uncategorized-tag';
import type { Transaction } from '@/graphql/types';
import { formatCivilDate, formatTransactionAmount } from '@/lib/format';

interface TransactionsTableProps {
  transactions: Transaction[];
  deletingTransactionId: string | null;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
}

export function TransactionsTable({
  transactions,
  deletingTransactionId,
  onEdit,
  onDelete,
}: TransactionsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-176 border-collapse text-left">
        <thead>
          <tr className="border-b border-gray-200 text-xs tracking-wider text-gray-500 uppercase">
            <th scope="col" className="px-6 py-4 font-normal">
              Descrição
            </th>
            <th scope="col" className="px-4 py-4 text-center font-normal">
              Data
            </th>
            <th scope="col" className="px-4 py-4 text-center font-normal">
              Categoria
            </th>
            <th scope="col" className="px-4 py-4 text-center font-normal">
              Tipo
            </th>
            <th scope="col" className="px-4 py-4 text-right font-normal">
              Valor
            </th>
            <th scope="col" className="px-6 py-4 text-right font-normal">
              Ações
            </th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => {
            const isDeleting = deletingTransactionId === transaction.id;

            return (
              <tr
                key={transaction.id}
                className="border-b border-gray-200 transition-colors last:border-b-0 hover:bg-gray-100/50"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    {transaction.category ? (
                      <CategoryIcon
                        icon={transaction.category.icon}
                        color={transaction.category.color}
                      />
                    ) : (
                      <UncategorizedIcon />
                    )}
                    <span className="text-base font-medium text-gray-800">
                      {transaction.description}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-4 text-center text-sm whitespace-nowrap text-gray-500 tabular-nums">
                  {formatCivilDate(transaction.date)}
                </td>
                <td className="px-4 py-4 text-center whitespace-nowrap">
                  {transaction.category ? (
                    <CategoryTag
                      title={transaction.category.title}
                      color={transaction.category.color}
                    />
                  ) : (
                    <UncategorizedTag />
                  )}
                </td>
                <td className="px-4 py-4 text-center whitespace-nowrap">
                  <TransactionTypeBadge type={transaction.type} />
                </td>
                <td className="px-4 py-4 text-right text-sm font-semibold whitespace-nowrap text-gray-800 tabular-nums">
                  {formatTransactionAmount(transaction.amountCents, transaction.type)}
                </td>
                <td className="px-6 py-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      disabled={isDeleting}
                      onClick={() => onDelete(transaction)}
                      aria-label={`Excluir transação ${transaction.description}`}
                    >
                      <Trash className="text-danger size-4" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => onEdit(transaction)}
                      aria-label={`Editar transação ${transaction.description}`}
                    >
                      <SquarePen className="size-4 text-gray-700" aria-hidden="true" />
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
