import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { formatResultsRange } from '@/lib/format';
import { getPaginationItems, PAGINATION_ELLIPSIS } from '@/lib/pagination';

interface TransactionsPaginationProps {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
}

export function TransactionsPagination({
  page,
  pageSize,
  total,
  totalPages,
  isLoading = false,
  onPageChange,
}: TransactionsPaginationProps) {
  if (total <= 0) {
    return null;
  }

  const items = getPaginationItems(page, totalPages);
  const rangeText = formatResultsRange(page, pageSize, total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-6 py-4 sm:flex-row">
      <p className="text-sm text-gray-500 tabular-nums">{rangeText}</p>

      <nav aria-label="Paginação" className="flex items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={page <= 1 || isLoading}
          onClick={() => onPageChange(page - 1)}
          aria-label="Página anterior"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Button>

        {items.map((item, index) => {
          if (item === PAGINATION_ELLIPSIS) {
            return (
              <span
                key={`ellipsis-${index}`}
                className="flex size-8 items-center justify-center text-sm text-gray-500 select-none"
                aria-hidden="true"
              >
                {PAGINATION_ELLIPSIS}
              </span>
            );
          }

          const isCurrent = item === page;

          return (
            <Button
              key={item}
              type="button"
              variant={isCurrent ? 'default' : 'outline'}
              size="icon"
              disabled={isLoading}
              onClick={() => onPageChange(item)}
              aria-label={`Página ${item}`}
              aria-current={isCurrent ? 'page' : undefined}
              className="tabular-nums"
            >
              {item}
            </Button>
          );
        })}

        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={page >= totalPages || isLoading}
          onClick={() => onPageChange(page + 1)}
          aria-label="Próxima página"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </nav>
    </div>
  );
}
