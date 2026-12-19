// Sem equivalente no Figma: estado definido no DESIGN.md (Estados que o Figma não traz)
import { CircleAlert } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { MESSAGES } from '@/lib/constants';

interface QueryErrorStateProps {
  refetch: () => Promise<unknown> | unknown;
}

export function QueryErrorState({ refetch }: QueryErrorStateProps) {
  const [isRetrying, setIsRetrying] = useState(false);

  async function handleRetry() {
    if (isRetrying) {
      return;
    }

    setIsRetrying(true);
    try {
      await refetch();
    } catch {
      // Erro tratado pelo estado da consulta e pelo toast global da tela.
    } finally {
      setIsRetrying(false);
    }
  }

  return (
    <Card
      role="alert"
      className="flex flex-col items-center justify-center gap-4 border border-gray-200 px-6 py-12 text-center ring-0"
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-gray-100">
        <CircleAlert className="size-6 text-gray-500" aria-hidden="true" />
      </div>
      <p className="text-sm text-gray-500">{MESSAGES.loadDataError}</p>
      <Button
        type="button"
        variant="outline"
        className="h-10 text-sm"
        disabled={isRetrying}
        onClick={handleRetry}
      >
        {isRetrying && <Spinner aria-hidden="true" />}
        Tentar novamente
      </Button>
    </Card>
  );
}
