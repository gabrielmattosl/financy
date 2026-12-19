import { SquarePen, Trash } from 'lucide-react';

import { CategoryIcon } from '@/components/category-icon';
import { CategoryTag } from '@/components/category-tag';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Category } from '@/graphql/types';
import { formatItemCount } from '@/lib/format';

interface CategoryCardProps {
  category: Category;
  onEdit?: (category: Category) => void;
  onDelete?: (category: Category) => void;
  isDeleting?: boolean;
}

export function CategoryCard({
  category,
  onEdit,
  onDelete,
  isDeleting = false,
}: CategoryCardProps) {
  return (
    <Card className="flex flex-col justify-between gap-4 border border-gray-200 p-6 ring-0">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <CategoryIcon icon={category.icon} color={category.color} />
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={isDeleting}
              onClick={onDelete ? () => onDelete(category) : undefined}
              aria-label={`Excluir categoria ${category.title}`}
            >
              <Trash className="text-danger size-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={onEdit ? () => onEdit(category) : undefined}
              aria-label={`Editar categoria ${category.title}`}
            >
              <SquarePen className="size-4 text-gray-700" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="space-y-1">
          <h2 className="text-base font-semibold text-gray-800">{category.title}</h2>
          {category.description && <p className="text-sm text-gray-500">{category.description}</p>}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-2">
        <div className="min-w-0">
          <CategoryTag title={category.title} color={category.color} />
        </div>
        <span className="shrink-0 text-sm text-gray-500 tabular-nums">
          {formatItemCount(category.transactionCount)}
        </span>
      </div>
    </Card>
  );
}
