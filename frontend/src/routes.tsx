import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';

import { Skeleton } from '@/components/ui/skeleton';
import { AppLayout } from '@/pages/_layouts/app';
import { AuthLayout } from '@/pages/_layouts/auth';
import { Categories } from '@/pages/app/categories/categories';
import { Dashboard } from '@/pages/app/dashboard/dashboard';
import { Profile } from '@/pages/app/profile/profile';
import { Transactions } from '@/pages/app/transactions/transactions';
import { SignIn } from '@/pages/auth/sign-in';
import { SignUp } from '@/pages/auth/sign-up';
import { ErrorPage } from '@/pages/error';
import { useAuthStore } from '@/store/auth';

function HomeRoute() {
  const token = useAuthStore((state) => state.token);
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth);

  if (isCheckingAuth) {
    return (
      <div role="status" aria-label="Verificando sessão" className="min-h-screen bg-gray-100 p-6">
        <Skeleton className="mx-auto h-48 max-w-[1120px] bg-gray-200" />
      </div>
    );
  }

  if (token) {
    return (
      <AppLayout>
        <Dashboard />
      </AppLayout>
    );
  }

  return (
    <AuthLayout>
      <SignIn />
    </AuthLayout>
  );
}

function FallbackRoute() {
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth);

  if (isCheckingAuth) {
    return (
      <div role="status" aria-label="Verificando sessão" className="min-h-screen bg-gray-100 p-6">
        <Skeleton className="mx-auto h-48 max-w-[1120px] bg-gray-200" />
      </div>
    );
  }

  return <Navigate to="/" replace />;
}

export const routes: RouteObject[] = [
  {
    path: '/',
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <HomeRoute />,
      },
      {
        element: <AuthLayout />,
        children: [
          {
            path: 'cadastro',
            element: <SignUp />,
          },
        ],
      },
      {
        element: <AppLayout />,
        children: [
          {
            path: 'transacoes',
            element: <Transactions />,
          },
          {
            path: 'categorias',
            element: <Categories />,
          },
          {
            path: 'perfil',
            element: <Profile />,
          },
        ],
      },
      {
        path: '*',
        element: <FallbackRoute />,
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
