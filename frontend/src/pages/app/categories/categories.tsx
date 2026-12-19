import { useQuery } from '@apollo/client/react';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { QueryErrorState } from '@/components/query-error-state';
import { Button } from '@/components/ui/button';
import { CATEGORIES_QUERY } from '@/graphql/categories';
import type { CategoriesQueryData, Category } from '@/graphql/types';
import { MESSAGES } from '@/lib/constants';
import { isUnauthenticatedError } from '@/lib/graphql-errors';

import { CategoriesEmptyState } from './categories-empty-state';
import { CategoriesSkeleton } from './categories-skeleton';
import { CategoryCard } from './category-card';
import { CategoryDialog } from './category-dialog';
import { CategorySummaryCards } from './category-summary-cards';
import { DeleteCategoryDialog } from './delete-category-dialog';

export function Categories() {
  const { data, loading, error, refetch } = useQuery<CategoriesQueryData>(CATEGORIES_QUERY);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  const hasLoadError = Boolean(error && !isUnauthenticatedError(error));

  useEffect(() => {
    if (hasLoadError) {
      toast.error(MESSAGES.internal);
    }
  }, [hasLoadError, error]);

  const overview = data?.categories;
  const hasQueryError = !loading && !overview && hasLoadError;
  const hasCategories = (overview?.categories.length ?? 0) > 0;

  async function handleRetry() {
    await Promise.allSettled([refetch()]);
  }

  function handleOpenCreateDialog() {
    setEditingCategory(null);
    setIsDialogOpen(true);
  }

  function handleOpenEditDialog(category: Category) {
    setEditingCategory(category);
    setIsDialogOpen(true);
  }

  function handleCloseDialog() {
    setIsDialogOpen(false);
    setEditingCategory(null);
  }

  return (
    <>
      <title>Categorias | Financy</title>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Categorias</h1>
            <p className="text-base text-gray-500">Organize suas transações por categorias</p>
          </div>
          <Button
            type="button"
            className="h-10 self-start text-sm sm:self-auto"
            onClick={handleOpenCreateDialog}
          >
            <Plus className="size-4" aria-hidden="true" />
            Nova categoria
          </Button>
        </div>

        {loading && !overview && <CategoriesSkeleton />}

        {hasQueryError && <QueryErrorState refetch={handleRetry} />}

        {overview && (
          <>
            <CategorySummaryCards
              totalCategories={overview.totalCategories}
              totalTransactions={overview.totalTransactions}
              mostUsed={overview.mostUsed}
            />

            {hasCategories ? (
              <section
                aria-label="Lista de categorias"
                className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4"
              >
                {overview.categories.map((category) => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    onEdit={handleOpenEditDialog}
                    onDelete={setDeletingCategory}
                    isDeleting={deletingCategory?.id === category.id}
                  />
                ))}
              </section>
            ) : (
              <CategoriesEmptyState onCreateClick={handleOpenCreateDialog} />
            )}
          </>
        )}
      </div>

      <CategoryDialog open={isDialogOpen} category={editingCategory} onClose={handleCloseDialog} />
      <DeleteCategoryDialog category={deletingCategory} onClose={() => setDeletingCategory(null)} />
    </>
  );
}
