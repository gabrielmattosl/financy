import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ROUTES } from '@/lib/constants';
import { useAuthStore } from '@/store/auth';

export function NotFound() {
  const token = useAuthStore((state) => state.token);
  const actionLabel = token ? 'Voltar ao Dashboard' : 'Ir para o login';

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <title>Página não encontrada | Financy</title>
      <Card className="w-full max-w-[448px] items-center gap-4 border border-gray-200 bg-white p-8 text-center ring-0">
        <h1 className="text-2xl font-bold text-gray-800">Página não encontrada</h1>
        <Button asChild>
          <Link to={ROUTES.home}>{actionLabel}</Link>
        </Button>
      </Card>
    </main>
  );
}
