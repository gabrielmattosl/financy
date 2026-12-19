import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router';

import { AuthCheckingSkeleton } from '@/components/auth-checking-skeleton';
import { Header } from '@/components/header';
import { ROUTES } from '@/lib/constants';
import { useAuthStore } from '@/store/auth';

interface AppLayoutProps {
  children?: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const token = useAuthStore((state) => state.token);
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth);

  if (isCheckingAuth) {
    return <AuthCheckingSkeleton variant="app" />;
  }

  if (!token) {
    return <Navigate to={ROUTES.home} replace />;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <main className="mx-auto max-w-content px-6 py-6 lg:px-12 lg:py-12">
        {children ?? <Outlet />}
      </main>
    </div>
  );
}
