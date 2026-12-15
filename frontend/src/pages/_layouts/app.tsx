import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router';

import { Header } from '@/components/header';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/store/auth';

interface AppLayoutProps {
  children?: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const token = useAuthStore((state) => state.token);
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth);

  if (isCheckingAuth) {
    return (
      <div role="status" aria-label="Verificando sessão" className="min-h-screen bg-gray-100">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-6 px-6 py-6">
          <Skeleton className="h-10 w-full bg-gray-200" />
          <Skeleton className="h-48 w-full bg-gray-200" />
        </div>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <main className="mx-auto max-w-[1120px] px-6 py-6">{children ?? <Outlet />}</main>
    </div>
  );
}
