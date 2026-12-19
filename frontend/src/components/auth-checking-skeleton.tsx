// Sem equivalente no Figma: estado definido no DESIGN.md (Estados que o Figma não traz)
import { Skeleton } from '@/components/ui/skeleton';

interface AuthCheckingSkeletonProps {
  variant?: 'app' | 'auth';
}

export function AuthCheckingSkeleton({ variant = 'app' }: AuthCheckingSkeletonProps) {
  if (variant === 'auth') {
    return (
      <div
        role="status"
        aria-label="Verificando sessão"
        className="flex min-h-screen items-start justify-center bg-gray-100 px-4 pt-12"
      >
        <Skeleton className="max-w-auth h-64 w-full bg-gray-200" />
      </div>
    );
  }

  return (
    <div role="status" aria-label="Verificando sessão" className="min-h-screen bg-gray-100">
      <div className="max-w-content mx-auto flex flex-col gap-6 px-6 py-6 lg:px-12 lg:py-12">
        <Skeleton className="h-10 w-full bg-gray-200" />
        <Skeleton className="h-48 w-full bg-gray-200" />
      </div>
    </div>
  );
}
