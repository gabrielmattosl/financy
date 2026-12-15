import { ApolloProvider } from '@apollo/client/react';
import { RouterProvider } from 'react-router';

import { Toaster } from '@/components/ui/sonner';
import { apolloClient } from '@/lib/apollo';
import { router } from '@/routes';

export function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <Toaster />
      <RouterProvider router={router} />
    </ApolloProvider>
  );
}
