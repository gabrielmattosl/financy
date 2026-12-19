import { useQuery } from '@apollo/client/react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { QueryErrorState } from '@/components/query-error-state';
import { TransactionDialog } from '@/components/transaction-dialog';
import { CATEGORIES_QUERY } from '@/graphql/categories';
import { DASHBOARD_QUERY } from '@/graphql/dashboard';
import type {
  CategoriesQueryData,
  DashboardQueryData,
  DashboardQueryVariables,
} from '@/graphql/types';
import { MESSAGES } from '@/lib/constants';
import { currentMonthYear } from '@/lib/dates';
import { isUnauthenticatedError } from '@/lib/graphql-errors';

import { DashboardCategoriesSummary } from './dashboard-categories-summary';
import { DashboardRecentTransactions } from './dashboard-recent-transactions';
import { DashboardSkeleton } from './dashboard-skeleton';
import { DashboardSummaryCards } from './dashboard-summary-cards';

export function Dashboard() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const period = useMemo(() => currentMonthYear(), []);

  const {
    data,
    loading,
    error,
    refetch: refetchDashboard,
  } = useQuery<DashboardQueryData, DashboardQueryVariables>(DASHBOARD_QUERY, {
    variables: {
      month: period.month,
      year: period.year,
    },
  });

  const {
    data: categoriesData,
    loading: categoriesLoading,
    error: categoriesError,
    refetch: refetchCategories,
  } = useQuery<CategoriesQueryData>(CATEGORIES_QUERY);

  const queryError = error ?? categoriesError;
  const hasLoadError = Boolean(queryError && !isUnauthenticatedError(queryError));

  useEffect(() => {
    if (hasLoadError) {
      toast.error(MESSAGES.internal);
    }
  }, [hasLoadError, queryError]);

  const summary = data?.dashboard;
  const categoriesOverview = categoriesData?.categories;
  const hasData = Boolean(summary && categoriesOverview);
  const isInitialLoading = (loading || categoriesLoading) && !hasData;
  const hasQueryError = !isInitialLoading && !hasData && hasLoadError;
  const categories = categoriesOverview?.categories ?? [];
  const totalCategories = categoriesOverview?.totalCategories ?? 0;

  async function handleRetry() {
    await Promise.allSettled([refetchDashboard(), refetchCategories()]);
  }

  function handleOpenCreateDialog() {
    setIsDialogOpen(true);
  }

  function handleCloseDialog() {
    setIsDialogOpen(false);
  }

  return (
    <>
      <title>Dashboard | Financy</title>
      <div className="space-y-6">
        <h1 className="sr-only">Dashboard</h1>

        {isInitialLoading && <DashboardSkeleton />}

        {hasQueryError && <QueryErrorState refetch={handleRetry} />}

        {summary && categoriesOverview && (
          <>
            <DashboardSummaryCards
              balanceCents={summary.balanceCents}
              monthIncomeCents={summary.monthIncomeCents}
              monthExpenseCents={summary.monthExpenseCents}
            />

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <DashboardRecentTransactions
                  transactions={summary.recent}
                  onCreateTransaction={handleOpenCreateDialog}
                />
              </div>
              <DashboardCategoriesSummary
                categories={summary.categories}
                totalCategories={totalCategories}
              />
            </div>
          </>
        )}
      </div>

      <TransactionDialog
        open={isDialogOpen}
        transaction={null}
        categories={categories}
        onClose={handleCloseDialog}
      />
    </>
  );
}
