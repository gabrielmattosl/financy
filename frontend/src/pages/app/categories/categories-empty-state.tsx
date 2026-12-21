import { Plus, Tag } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface CategoriesEmptyStateProps {
  onCreateClick?: () => void;
}

export function CategoriesEmptyState({ onCreateClick }: CategoriesEmptyStateProps) {
  return (
    <Card className="items-center justify-center gap-4 border border-gray-200 px-6 py-12 text-center ring-0">
      <Tag className="size-10 text-gray-400" aria-hidden="true" />
      <p className="text-sm text-gray-500">Nenhuma categoria ainda.</p>
      <Button type="button" className="h-10 text-sm" onClick={onCreateClick}>
        <Plus className="size-4" aria-hidden="true" />
        Nova categoria
      </Button>
    </Card>
  );
}
