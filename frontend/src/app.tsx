import { ApolloProvider } from '@apollo/client/react';
import { useEffect, useRef } from 'react';
import { RouterProvider } from 'react-router';

import { Toaster } from '@/components/ui/sonner';
import { ME_QUERY } from '@/graphql/me';
import type { MeQueryData } from '@/graphql/types';
import { apolloClient, setAuthNavigator } from '@/lib/apollo';
import { ROUTES } from '@/lib/constants';
import { verifySession } from '@/lib/session';
import { router } from '@/routes';

setAuthNavigator(() => {
  void router.navigate(ROUTES.home, { replace: true });
});

async function fetchCurrentUser(signal: AbortSignal) {
  const { data } = await apolloClient.query<MeQueryData>({
    query: ME_QUERY,
    fetchPolicy: 'network-only',
    context: {
      fetchOptions: {
        signal,
      },
    },
  });

  if (!data?.me) {
    throw new Error('EMPTY_ME_RESPONSE');
  }

  return data.me;
}

export function App() {
  const hasCheckedSession = useRef(false);

  useEffect(() => {
    if (hasCheckedSession.current) {
      return;
    }

    hasCheckedSession.current = true;
    void verifySession(fetchCurrentUser);
  }, []);

  return (
    <ApolloProvider client={apolloClient}>
      <Toaster />
      <RouterProvider router={router} />
    </ApolloProvider>
  );
}
