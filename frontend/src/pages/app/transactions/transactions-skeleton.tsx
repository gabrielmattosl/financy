import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const SKELETON_ROWS = [1, 2, 3, 4, 5];

export function TransactionsSkeleton() {
  return (
    <Card
      aria-label="Carregando transações"
      className="overflow-hidden border border-gray-200 ring-0"
    >
      <div className="divide-y divide-gray-200">
        {SKELETON_ROWS.map((item) => (
          <div key={item} className="flex items-center justify-between gap-4 px-6 py-4">
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-full bg-gray-200" />
              <Skeleton className="h-4 w-44 bg-gray-200" />
            </div>
            <Skeleton className="hidden h-4 w-16 bg-gray-200 sm:block" />
            <Skeleton className="hidden h-6 w-24 rounded-full bg-gray-200 md:block" />
            <Skeleton className="hidden h-4 w-16 bg-gray-200 lg:block" />
            <Skeleton className="h-4 w-24 bg-gray-200" />
            <div className="flex items-center gap-2">
              <Skeleton className="size-8 rounded-lg bg-gray-200" />
              <Skeleton className="size-8 rounded-lg bg-gray-200" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
