import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from '@apollo/client';
import { SetContextLink } from '@apollo/client/link/context';
import { ErrorLink } from '@apollo/client/link/error';
import { toast } from 'sonner';

import { ERROR_MESSAGES, ROUTES } from '@/lib/constants';
import { env } from '@/lib/env';
import { isUnauthenticatedError } from '@/lib/graphql-errors';
import { useAuthStore } from '@/store/auth';

export const SESSION_EXPIRED_TOAST_ID = 'session-expired';

interface UnauthenticatedHandlerDeps {
  clearStore: () => Promise<unknown>;
  navigateToLogin: () => void;
}

export function createUnauthenticatedHandler({
  clearStore,
  navigateToLogin,
}: UnauthenticatedHandlerDeps) {
  let isLoggingOut = false;

  return async function handleError(error: unknown) {
    if (!isUnauthenticatedError(error)) {
      return;
    }

    if (isLoggingOut || !useAuthStore.getState().token) {
      return;
    }

    isLoggingOut = true;

    try {
      useAuthStore.getState().clearSession();
      toast.error(ERROR_MESSAGES.unauthenticated, { id: SESSION_EXPIRED_TOAST_ID });
      navigateToLogin();
      await clearStore();
    } finally {
      isLoggingOut = false;
    }
  };
}

let authNavigator: () => void = () => {
  window.location.assign(ROUTES.home);
};

export function setAuthNavigator(navigate: () => void) {
  authNavigator = navigate;
}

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

const handleApolloError = createUnauthenticatedHandler({
  clearStore: () => apolloClient.clearStore(),
  navigateToLogin: () => authNavigator(),
});

const errorLink = new ErrorLink(({ error }) => {
  void handleApolloError(error);
});

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache(),
});
