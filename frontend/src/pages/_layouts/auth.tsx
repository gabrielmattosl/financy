import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router';

import logo from '@/assets/Logo.svg';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/store/auth';

interface AuthLayoutProps {
  children?: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const token = useAuthStore((state) => state.token);
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth);

  if (isCheckingAuth) {
    return (
      <div
        role="status"
        aria-label="Verificando sessão"
        className="flex min-h-screen items-center justify-center bg-gray-100 px-4"
      >
        <Skeleton className="h-64 w-full max-w-[448px] bg-gray-200" />
      </div>
    );
  }

  if (token) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-gray-100 px-4 py-8">
      <img src={logo} alt="Financy" className="h-8 w-auto" />
      <Card className="w-full max-w-[448px] border border-gray-200 bg-white p-6 ring-0">
        {children ?? <Outlet />}
      </Card>
    </div>
  );
}
