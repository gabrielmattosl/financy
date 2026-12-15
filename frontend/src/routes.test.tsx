import { ApolloClient, ApolloLink, InMemoryCache } from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';
import { cleanup, render, screen } from '@testing-library/react';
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

function renderRoute(initialPath: string) {
  const client = new ApolloClient({
    link: ApolloLink.empty(),
    cache: new InMemoryCache(),
  });
  const router = createMemoryRouter(routes, { initialEntries: [initialPath] });
  render(
    <ApolloProvider client={client}>
      <RouterProvider router={router} />
    </ApolloProvider>,
  );
  return router;
}

function resetAuthStore() {
  useAuthStore.setState({
    token: null,
    user: null,
    isCheckingAuth: false,
  });
}

beforeEach(() => {
  resetAuthStore();
});

afterEach(() => {
  cleanup();
  resetAuthStore();
});

describe('Rotas — visitante (sem sessão)', () => {
  it('exibe a página de login em "/"', () => {
    const router = renderRoute('/');

    expect(router.state.location.pathname).toBe('/');
    expect(screen.getByRole('heading', { name: 'Fazer login' })).toBeTruthy();
  });

  it('permite acesso à página de cadastro em "/cadastro"', () => {
    const router = renderRoute('/cadastro');

    expect(router.state.location.pathname).toBe('/cadastro');
    expect(screen.getByRole('heading', { name: 'Criar conta' })).toBeTruthy();
  });

  it.each(['/transacoes', '/categorias', '/perfil'])(
    'redireciona visitante de "%s" para "/" e exibe o login',
    (path) => {
      const router = renderRoute(path);

      expect(router.state.location.pathname).toBe('/');
      expect(screen.getByRole('heading', { name: 'Fazer login' })).toBeTruthy();
    },
  );

  it('exibe a página 404 em "/qualquer" com botão "Ir para o login" apontando para "/"', () => {
    const router = renderRoute('/qualquer');

    expect(router.state.location.pathname).toBe('/qualquer');
    expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeTruthy();
    const link = screen.getByRole('link', { name: 'Ir para o login' });
    expect(link.getAttribute('href')).toBe('/');
  });
});

describe('Rotas — usuário autenticado (com sessão)', () => {
  beforeEach(() => {
    useAuthStore.setState({
      token: MOCK_TOKEN,
      user: MOCK_USER,
      isCheckingAuth: false,
    });
  });

  it('exibe o Dashboard em "/"', () => {
    const router = renderRoute('/');

    expect(router.state.location.pathname).toBe('/');
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeTruthy();
  });

  it('redireciona "/cadastro" para "/" e exibe o Dashboard', () => {
    const router = renderRoute('/cadastro');

    expect(router.state.location.pathname).toBe('/');
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeTruthy();
  });

  it('exibe a página 404 em "/qualquer" com botão "Voltar ao Dashboard" apontando para "/"', () => {
    const router = renderRoute('/qualquer');

    expect(router.state.location.pathname).toBe('/qualquer');
    expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeTruthy();
    const link = screen.getByRole('link', { name: 'Voltar ao Dashboard' });
    expect(link.getAttribute('href')).toBe('/');
  });

  it.each<[string, string]>([
    ['/transacoes', 'Transações'],
    ['/categorias', 'Categorias'],
    ['/perfil', 'Perfil'],
  ])('abre a página "%s" (%s) sem redirecionar (caso de controle)', (path, heading) => {
    const router = renderRoute(path);

    expect(router.state.location.pathname).toBe(path);
    expect(screen.getByRole('heading', { name: heading })).toBeTruthy();
  });
});

describe('Rotas — verificação de sessão em andamento (isCheckingAuth)', () => {
  it('não redireciona em "/transacoes" e exibe o skeleton', () => {
    useAuthStore.setState({
      token: null,
      user: null,
      isCheckingAuth: true,
    });

    const router = renderRoute('/transacoes');

    expect(router.state.location.pathname).toBe('/transacoes');
    expect(screen.queryByRole('heading', { name: 'Fazer login' })).toBeNull();
    expect(document.querySelector('[data-slot="skeleton"]')).toBeTruthy();
  });
});
