import { ArrowUpDown, Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { MESSAGES } from '@/lib/constants';

interface TransactionsEmptyStateProps {
  hasActiveFilters: boolean;
  onCreateClick?: () => void;
  onClearFilters: () => void;
}

export function TransactionsEmptyState({
  hasActiveFilters,
  onCreateClick,
  onClearFilters,
}: TransactionsEmptyStateProps) {
  return (
    <Card className="flex flex-col items-center justify-center gap-4 border border-gray-200 px-6 py-12 text-center ring-0">
      <div className="flex size-12 items-center justify-center rounded-full bg-gray-100">
        <ArrowUpDown className="size-6 text-gray-500" aria-hidden="true" />
      </div>
      <p className="text-sm text-gray-500">
        {hasActiveFilters ? MESSAGES.noFilteredTransactions : MESSAGES.noTransactions}
      </p>
      {hasActiveFilters ? (
        <Button type="button" variant="outline" className="h-10" onClick={onClearFilters}>
          Limpar filtros
        </Button>
      ) : (
        <Button type="button" className="h-10" onClick={onCreateClick}>
          <Plus className="size-4" aria-hidden="true" />
          Nova transação
        </Button>
      )}
    </Card>
  );
}
