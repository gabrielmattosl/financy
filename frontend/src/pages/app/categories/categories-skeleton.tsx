import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const SUMMARY_SKELETON_COUNT = 3;
const GRID_SKELETON_COUNT = 6;

export function CategoriesSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Carregando categorias">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: SUMMARY_SKELETON_COUNT }, (_, index) => (
          <Card key={index} className="gap-3 border border-gray-200 p-6 ring-0">
            <Skeleton className="h-4 w-36 bg-gray-200" />
            <Skeleton className="h-8 w-24 bg-gray-200" />
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: GRID_SKELETON_COUNT }, (_, index) => (
          <Card key={index} className="gap-4 border border-gray-200 p-6 ring-0">
            <div className="flex items-start justify-between">
              <Skeleton className="size-10 rounded-full bg-gray-200" />
              <div className="flex gap-2">
                <Skeleton className="size-8 rounded-lg bg-gray-200" />
                <Skeleton className="size-8 rounded-lg bg-gray-200" />
              </div>
            </div>
            <div className="space-y-2">
              <Skeleton className="h-5 w-32 bg-gray-200" />
              <Skeleton className="h-4 w-full bg-gray-200" />
            </div>
            <div className="flex items-center justify-between pt-2">
              <Skeleton className="h-6 w-24 rounded-full bg-gray-200" />
              <Skeleton className="h-4 w-14 bg-gray-200" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
