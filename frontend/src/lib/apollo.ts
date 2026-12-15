import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from '@apollo/client';
import { SetContextLink } from '@apollo/client/link/context';

import { env } from '@/lib/env';
import { useAuthStore } from '@/store/auth';

const httpLink = new HttpLink({
  uri: env.VITE_BACKEND_URL,
});

const authLink = new SetContextLink((prevContext) => {
  const { token } = useAuthStore.getState();

  if (!token) {
    return prevContext;
  }

  return {
    ...prevContext,
    headers: {
      ...prevContext.headers,
      Authorization: `Bearer ${token}`,
    },
  };
});

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([authLink, httpLink]),
  cache: new InMemoryCache(),
});
