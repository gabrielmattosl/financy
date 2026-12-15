import { useQuery } from '@apollo/client/react';
import { Plus, Tag } from 'lucide-react';
import { useEffect } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CATEGORIES_QUERY } from '@/graphql/categories';
import type { CategoriesQueryData } from '@/graphql/types';
import { MESSAGES } from '@/lib/constants';
import { isUnauthenticatedError } from '@/lib/graphql-errors';

import { CategoriesSkeleton } from './categories-skeleton';
import { CategoryCard } from './category-card';
import { CategorySummaryCards } from './category-summary-cards';

export function Categories() {
  const { data, loading, error } = useQuery<CategoriesQueryData>(CATEGORIES_QUERY);

  useEffect(() => {
    if (error && !isUnauthenticatedError(error)) {
      toast.error(MESSAGES.internal);
    }
  }, [error]);

  const overview = data?.categories;
  const hasCategories = (overview?.categories.length ?? 0) > 0;

  return (
    <>
      <title>Categorias | Financy</title>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Categorias</h1>
            <p className="text-sm text-gray-500">Organize suas transações por categorias</p>
          </div>
          <Button type="button" className="h-10 self-start sm:self-auto">
            <Plus className="size-4" aria-hidden="true" />
            Nova categoria
          </Button>
        </div>

        {loading && !overview && <CategoriesSkeleton />}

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
                className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
              >
                {overview.categories.map((category) => (
                  <CategoryCard key={category.id} category={category} />
                ))}
              </section>
            ) : (
              <Card className="items-center justify-center gap-4 border border-gray-200 px-6 py-12 text-center ring-0">
                <Tag className="size-10 text-gray-400" aria-hidden="true" />
                <p className="text-sm text-gray-500">Nenhuma categoria ainda.</p>
                <Button type="button" className="h-10">
                  <Plus className="size-4" aria-hidden="true" />
                  Nova categoria
                </Button>
              </Card>
            )}
          </>
        )}
      </div>
    </>
  );
}
