import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const SUMMARY_CARD_KEYS = ['balance', 'income', 'expense'] as const;
const LIST_ROW_KEYS = ['row-1', 'row-2', 'row-3', 'row-4', 'row-5'] as const;

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Carregando dashboard">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {SUMMARY_CARD_KEYS.map((key) => (
          <Card key={key} className="gap-3 border border-gray-200 p-6 ring-0">
            <div className="flex items-center gap-3">
              <Skeleton className="size-5 rounded-full bg-gray-200" />
              <Skeleton className="h-4 w-28 bg-gray-200" />
            </div>
            <Skeleton className="h-8 w-36 bg-gray-200" />
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="gap-0 overflow-hidden border border-gray-200 p-0 ring-0 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <Skeleton className="h-4 w-36 bg-gray-200" />
            <Skeleton className="h-4 w-20 bg-gray-200" />
          </div>
          <div className="divide-y divide-gray-200">
            {LIST_ROW_KEYS.map((key) => (
              <div
                key={key}
                className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 sm:grid sm:grid-cols-[minmax(0,1fr)_10rem_10.5rem] sm:items-center sm:gap-4"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 rounded-lg bg-gray-200" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-40 bg-gray-200" />
                    <Skeleton className="h-3 w-16 bg-gray-200" />
                  </div>
                </div>
                <div className="min-w-0 sm:flex sm:justify-center">
                  <Skeleton className="h-6 w-24 rounded-full bg-gray-200" />
                </div>
                <Skeleton className="h-4 w-20 bg-gray-200 sm:justify-self-end" />
              </div>
            ))}
          </div>
        </Card>

        <Card className="gap-0 overflow-hidden border border-gray-200 p-0 ring-0">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <Skeleton className="h-4 w-24 bg-gray-200" />
            <Skeleton className="h-4 w-20 bg-gray-200" />
          </div>
          <div className="py-2">
            {LIST_ROW_KEYS.map((key) => (
              <div key={key} className="flex items-center justify-between gap-3 px-6 py-3">
                <Skeleton className="h-6 w-24 rounded-full bg-gray-200" />
                <div className="flex items-center gap-3">
                  <Skeleton className="h-3 w-12 bg-gray-200" />
                  <Skeleton className="h-4 w-20 bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
