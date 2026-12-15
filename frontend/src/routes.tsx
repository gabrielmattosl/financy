import { createBrowserRouter, type RouteObject } from 'react-router';

import { AuthCheckingSkeleton } from '@/components/auth-checking-skeleton';
import { ROUTES } from '@/lib/constants';
import { AppLayout } from '@/pages/_layouts/app';
import { AuthLayout } from '@/pages/_layouts/auth';
import { NotFound } from '@/pages/404';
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
    return <AuthCheckingSkeleton variant="app" />;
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
    return <AuthCheckingSkeleton variant="app" />;
  }

  return <NotFound />;
}

export const routes: RouteObject[] = [
  {
    path: ROUTES.home,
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
            path: ROUTES.signUp.slice(1),
            element: <SignUp />,
          },
        ],
      },
      {
        element: <AppLayout />,
        children: [
          {
            path: ROUTES.transactions.slice(1),
            element: <Transactions />,
          },
          {
            path: ROUTES.categories.slice(1),
            element: <Categories />,
          },
          {
            path: ROUTES.profile.slice(1),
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
