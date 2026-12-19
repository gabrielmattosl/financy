import { useQuery } from '@apollo/client/react';
import { Plus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { QueryErrorState } from '@/components/query-error-state';
import { TransactionDialog } from '@/components/transaction-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CATEGORIES_QUERY } from '@/graphql/categories';
import { TRANSACTIONS_QUERY } from '@/graphql/transactions';
import type {
  CategoriesQueryData,
  Transaction,
  TransactionsQueryData,
  TransactionsQueryVariables,
} from '@/graphql/types';
import { MESSAGES } from '@/lib/constants';
import { isUnauthenticatedError } from '@/lib/graphql-errors';
import {
  buildTransactionFilterVariable,
  getClearedTransactionFilters,
  hasActiveTransactionFilters,
  readTransactionFilters,
  resolveValidCategoryFilter,
  type TransactionCategoryFilter,
  type TransactionFiltersState,
  type TransactionTypeFilter,
  writeTransactionFilters,
} from '@/lib/transaction-filters';
import { useAuthStore } from '@/store/auth';

import { DeleteTransactionDialog } from './delete-transaction-dialog';
import { TransactionFiltersBar } from './transaction-filters-bar';
import { TransactionsEmptyState } from './transactions-empty-state';
import { TransactionsPagination } from './transactions-pagination';
import { TransactionsSkeleton } from './transactions-skeleton';
import { TransactionsTable } from './transactions-table';

const SEARCH_DEBOUNCE_MS = 400;

export function Transactions() {
  const userId = useAuthStore((state) => state.user?.id);
  const [filters, setFilters] = useState<TransactionFiltersState>(() =>
    readTransactionFilters(userId),
  );
  const [searchInput, setSearchInput] = useState(() => filters.search);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [deletingTransaction, setDeletingTransaction] = useState<Transaction | null>(null);

  const {
    data: categoriesData,
    error: categoriesError,
    refetch: refetchCategories,
  } = useQuery<CategoriesQueryData>(CATEGORIES_QUERY);

  const categories = useMemo(() => categoriesData?.categories.categories ?? [], [categoriesData]);

  const effectiveFilters = useMemo<TransactionFiltersState>(() => {
    if (!categoriesData) {
      return filters;
    }

    const validCategoryIds = new Set(categories.map((category) => category.id));
    return resolveValidCategoryFilter(filters, validCategoryIds);
  }, [categoriesData, categories, filters]);

  const filterVariable = useMemo(
    () => buildTransactionFilterVariable(effectiveFilters),
    [effectiveFilters],
  );

  const {
    data,
    loading,
    error,
    refetch: refetchTransactions,
  } = useQuery<TransactionsQueryData, TransactionsQueryVariables>(TRANSACTIONS_QUERY, {
    variables: {
      filter: filterVariable,
      page: effectiveFilters.page,
    },
  });

  useEffect(() => {
    if (searchInput === filters.search) {
      return;
    }

    const timer = window.setTimeout(() => {
      setFilters((current) => ({ ...current, search: searchInput, page: 1 }));
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [searchInput, filters.search]);

  useEffect(() => {
    if (userId) {
      writeTransactionFilters(userId, effectiveFilters);
    }
  }, [userId, effectiveFilters]);

  const queryError = error ?? categoriesError;
  const hasLoadError = Boolean(queryError && !isUnauthenticatedError(queryError));

  useEffect(() => {
    if (hasLoadError) {
      toast.error(MESSAGES.internal);
    }
  }, [hasLoadError, queryError]);

  const pageData = data?.transactions;
  const hasQueryError = !loading && !pageData && Boolean(error && !isUnauthenticatedError(error));
  const hasActiveFilters = hasActiveTransactionFilters(effectiveFilters);

  const handleRetry = useCallback(async () => {
    const requests: Array<Promise<unknown>> = [refetchTransactions()];
    if (categoriesError) {
      requests.push(refetchCategories());
    }
    await Promise.allSettled(requests);
  }, [refetchTransactions, refetchCategories, categoriesError]);

  const handleTypeChange = useCallback((type: TransactionTypeFilter) => {
    setFilters((current) => ({ ...current, type, page: 1 }));
  }, []);

  const handleCategoryChange = useCallback((category: TransactionCategoryFilter) => {
    setFilters((current) => ({ ...current, category, page: 1 }));
  }, []);

  const handlePeriodChange = useCallback((month: number | null, year: number | null) => {
    setFilters((current) => ({ ...current, month, year, page: 1 }));
  }, []);

  const handleClearFilters = useCallback(() => {
    setSearchInput('');
    setFilters(getClearedTransactionFilters());
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setFilters((current) => ({ ...current, page }));
  }, []);

  const handleOpenCreateDialog = useCallback(() => {
    setEditingTransaction(null);
    setIsDialogOpen(true);
  }, []);

  const handleOpenEditDialog = useCallback((transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsDialogOpen(true);
  }, []);

  const handleCloseDialog = useCallback(() => {
    setIsDialogOpen(false);
    setEditingTransaction(null);
  }, []);

  const handleTransactionDeleted = useCallback(() => {
    if (pageData && pageData.items.length === 1 && effectiveFilters.page > 1) {
      setFilters((current) => ({ ...current, page: current.page - 1 }));
    }
  }, [pageData, effectiveFilters.page]);

  return (
    <>
      <title>Transações | Financy</title>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Transações</h1>
            <p className="text-base text-gray-500">Gerencie todas as suas transações financeiras</p>
          </div>
          <Button
            type="button"
            className="h-10 self-start text-sm sm:self-auto"
            onClick={handleOpenCreateDialog}
          >
            <Plus className="size-4" aria-hidden="true" />
            Nova transação
          </Button>
        </div>

        <TransactionFiltersBar
          filters={effectiveFilters}
          searchInput={searchInput}
          categories={categories}
          hasActiveFilters={hasActiveFilters}
          isLoading={loading}
          onSearchInputChange={setSearchInput}
          onTypeChange={handleTypeChange}
          onCategoryChange={handleCategoryChange}
          onPeriodChange={handlePeriodChange}
          onClearFilters={handleClearFilters}
        />

        {loading && !pageData && <TransactionsSkeleton />}

        {hasQueryError && <QueryErrorState refetch={handleRetry} />}

        {pageData &&
          (pageData.total > 0 ? (
            <Card className="overflow-hidden border border-gray-200 ring-0">
              <TransactionsTable
                transactions={pageData.items}
                deletingTransactionId={deletingTransaction?.id ?? null}
                onEdit={handleOpenEditDialog}
                onDelete={setDeletingTransaction}
              />
              <TransactionsPagination
                page={pageData.page}
                pageSize={pageData.pageSize}
                total={pageData.total}
                totalPages={pageData.totalPages}
                isLoading={loading}
                onPageChange={handlePageChange}
              />
            </Card>
          ) : (
            <TransactionsEmptyState
              hasActiveFilters={hasActiveFilters}
              isLoading={loading}
              onCreateClick={handleOpenCreateDialog}
              onClearFilters={handleClearFilters}
            />
          ))}
      </div>

      <TransactionDialog
        open={isDialogOpen}
        transaction={editingTransaction}
        categories={categories}
        onClose={handleCloseDialog}
      />

      <DeleteTransactionDialog
        transaction={deletingTransaction}
        onClose={() => setDeletingTransaction(null)}
        onDeleted={handleTransactionDeleted}
      />
    </>
  );
}
