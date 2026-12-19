import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router';

import logo from '@/assets/Logo.svg';
import { AuthCheckingSkeleton } from '@/components/auth-checking-skeleton';
import { Card } from '@/components/ui/card';
import { ROUTES } from '@/lib/constants';
import { useAuthStore } from '@/store/auth';

interface AuthLayoutProps {
  children?: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const token = useAuthStore((state) => state.token);
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth);

  if (isCheckingAuth) {
    return <AuthCheckingSkeleton variant="auth" />;
  }

  if (token) {
    return <Navigate to={ROUTES.home} replace />;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-start gap-8 bg-gray-100 px-4 pt-12 pb-8">
      <img src={logo} alt="Financy" className="h-8 w-auto" />
      <Card className="w-full max-w-auth border border-gray-200 bg-white p-8 ring-0">
        {children ?? <Outlet />}
      </Card>
    </div>
  );
}
