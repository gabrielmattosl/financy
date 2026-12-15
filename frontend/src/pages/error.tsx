import { Card } from '@/components/ui/card';

export function ErrorPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <Card className="w-full max-w-[448px] border border-gray-200 bg-white p-6 text-center ring-0">
        <p className="text-sm font-medium text-gray-800">Algo deu errado. Recarregue a página.</p>
      </Card>
    </main>
  );
}
