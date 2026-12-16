import { ApolloClient, ApolloLink, InMemoryCache } from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { routes } from '@/routes';
import { type AuthUser, useAuthStore } from '@/store/auth';

const MOCK_USER: AuthUser = {
  id: 'user-1',
  name: 'Maria Silva',
  email: 'maria@exemplo.com',
};

const MOCK_TOKEN = 'test-jwt-token';

function resetSession() {
  useAuthStore.getState().clearSession();
  useAuthStore.setState({ isCheckingAuth: false });
}

beforeEach(() => {
  resetSession();
});

afterEach(() => {
  cleanup();
  resetSession();
});

describe('Profile — Sair da conta', () => {
  it('limpa a sessão e leva ao login ao clicar em "Sair da conta"', async () => {
    useAuthStore.getState().setSession({
      token: MOCK_TOKEN,
      user: MOCK_USER,
      rememberMe: true,
    });
    useAuthStore.setState({ isCheckingAuth: false });

    const client = new ApolloClient({
      link: ApolloLink.empty(),
      cache: new InMemoryCache(),
    });
    const router = createMemoryRouter(routes, { initialEntries: ['/perfil'] });

    render(
      <ApolloProvider client={client}>
        <RouterProvider router={router} />
      </ApolloProvider>,
    );

    const signOutButton = screen.getByRole('button', { name: /sair da conta/i });
    fireEvent.click(signOutButton);

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/');
    });

    expect(screen.getByRole('heading', { name: 'Fazer login' })).toBeTruthy();
    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });
});
