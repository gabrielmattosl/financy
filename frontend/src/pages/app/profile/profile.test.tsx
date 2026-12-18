import { ApolloClient, ApolloLink, InMemoryCache, Observable } from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { toast } from 'sonner';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MESSAGES } from '@/lib/constants';
import { routes } from '@/routes';
import { type AuthUser, useAuthStore } from '@/store/auth';

const MOCK_USER: AuthUser = {
  id: 'user-1',
  name: 'Maria Silva',
  email: 'maria@exemplo.com',
};

const OTHER_USER: AuthUser = {
  id: 'user-2',
  name: 'Bruno Costa',
  email: 'bruno@exemplo.com',
};

const MOCK_TOKEN = 'test-jwt-token';

function resetSession() {
  useAuthStore.getState().clearSession();
  useAuthStore.setState({ isCheckingAuth: false });
}

function renderProfile(link: ApolloLink = ApolloLink.empty()) {
  useAuthStore.getState().setSession(MOCK_TOKEN, MOCK_USER, true);
  useAuthStore.setState({ isCheckingAuth: false });

  const client = new ApolloClient({
    link,
    cache: new InMemoryCache(),
  });
  const router = createMemoryRouter(routes, { initialEntries: ['/perfil'] });

  render(
    <ApolloProvider client={client}>
      <RouterProvider router={router} />
    </ApolloProvider>,
  );

  return { client, router };
}

beforeEach(() => {
  resetSession();
});

afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
  resetSession();
});

describe('Profile — Sair da conta', () => {
  it('limpa a sessão, dispensa toasts e leva ao login ao clicar em "Sair da conta"', async () => {
    const dismissSpy = vi.spyOn(toast, 'dismiss');
    const { router } = renderProfile();

    const signOutButton = screen.getByRole('button', { name: /sair da conta/i });
    fireEvent.click(signOutButton);

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/');
    });

    expect(screen.getByRole('heading', { name: 'Fazer login' })).toBeTruthy();
    expect(dismissSpy).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });
});

describe('Profile — Formulário e atualização de nome', () => {
  it('exibe dados da conta, e-mail desabilitado com dica e botão salvar desativado sem alteração', () => {
    renderProfile();

    expect(screen.getByText('Maria Silva')).toBeTruthy();
    expect(screen.getByText('maria@exemplo.com')).toBeTruthy();

    const nameInput = screen.getByLabelText('Nome completo') as HTMLInputElement;
    const emailInput = screen.getByLabelText('E-mail') as HTMLInputElement;
    const saveButton = screen.getByRole('button', {
      name: 'Salvar alterações',
    }) as HTMLButtonElement;

    expect(nameInput.value).toBe('Maria Silva');
    expect(nameInput.maxLength).toBe(80);
    expect(emailInput.value).toBe('maria@exemplo.com');
    expect(emailInput.disabled).toBe(true);
    expect(screen.getByText('O e-mail não pode ser alterado')).toBeTruthy();
    expect(saveButton.disabled).toBe(true);

    fireEvent.change(nameInput, { target: { value: '  Maria Silva  ' } });
    expect(saveButton.disabled).toBe(true);

    fireEvent.change(nameInput, { target: { value: 'Maria Souza' } });
    expect(saveButton.disabled).toBe(false);
  });

  it('mostra erro no campo para nome inválido sem enviar mutation e aceita nome válido (controle)', async () => {
    const requestSpy = vi.fn();
    const link = new ApolloLink((operation) => {
      requestSpy(operation.operationName, operation.variables);
      return new Observable((observer) => {
        observer.next({
          data: {
            updateProfile: {
              __typename: 'User',
              id: MOCK_USER.id,
              name: 'Maria Souza',
              email: MOCK_USER.email,
            },
          },
        });
        observer.complete();
      });
    });

    renderProfile(link);

    const nameInput = screen.getByLabelText('Nome completo');
    const saveButton = screen.getByRole('button', { name: 'Salvar alterações' });

    fireEvent.change(nameInput, { target: { value: 'A' } });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toBe('Informe seu nome completo.');
    });
    expect(requestSpy).not.toHaveBeenCalled();

    // Caso de controle: nome válido dispara updateProfile
    fireEvent.change(nameInput, { target: { value: 'Maria Souza' } });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(requestSpy).toHaveBeenCalledTimes(1);
    });
  });

  it('evita duplo envio, atualiza store/cabeçalho, mostra toast e desativa o botão após salvar', async () => {
    const toastSuccessSpy = vi.spyOn(toast, 'success');
    const requestSpy = vi.fn();
    let resolveRequest: (() => void) | null = null;

    const link = new ApolloLink((operation) => {
      requestSpy(operation.operationName, operation.variables);
      return new Observable((observer) => {
        resolveRequest = () => {
          observer.next({
            data: {
              updateProfile: {
                __typename: 'User',
                id: MOCK_USER.id,
                name: 'Ana Oliveira',
                email: MOCK_USER.email,
              },
            },
          });
          observer.complete();
        };
      });
    });

    renderProfile(link);

    const nameInput = screen.getByLabelText('Nome completo');
    const saveButton = screen.getByRole('button', {
      name: 'Salvar alterações',
    }) as HTMLButtonElement;

    fireEvent.change(nameInput, { target: { value: '  Ana Oliveira  ' } });
    fireEvent.click(saveButton);
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(saveButton.disabled).toBe(true);
    });
    expect(requestSpy).toHaveBeenCalledTimes(1);
    expect(requestSpy).toHaveBeenCalledWith('UpdateProfile', { name: 'Ana Oliveira' });

    resolveRequest?.();

    await waitFor(() => {
      expect(toastSuccessSpy).toHaveBeenCalledWith('Perfil atualizado.');
    });

    expect(useAuthStore.getState().user?.name).toBe('Ana Oliveira');
    expect(screen.getAllByText('AO').length).toBeGreaterThanOrEqual(2);
    expect(saveButton.disabled).toBe(true);
  });

  it('exibe erro VALIDATION do servidor no campo e reativa o botão', async () => {
    const link = new ApolloLink(
      () =>
        new Observable((observer) => {
          observer.next({
            errors: [
              {
                message: 'Dados inválidos.',
                extensions: {
                  code: 'VALIDATION',
                  fields: [{ field: 'name', message: 'Informe seu nome completo.' }],
                },
              },
            ],
          });
          observer.complete();
        }),
    );

    renderProfile(link);

    const nameInput = screen.getByLabelText('Nome completo');
    const saveButton = screen.getByRole('button', {
      name: 'Salvar alterações',
    }) as HTMLButtonElement;

    fireEvent.change(nameInput, { target: { value: 'Maria Nova' } });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toBe('Informe seu nome completo.');
    });
    expect(saveButton.disabled).toBe(false);
  });

  it('exibe toast INTERNAL em erro inesperado e reativa o botão', async () => {
    const toastErrorSpy = vi.spyOn(toast, 'error');
    const link = new ApolloLink(
      () =>
        new Observable((observer) => {
          observer.error(new Error('Network failure'));
        }),
    );

    renderProfile(link);

    const nameInput = screen.getByLabelText('Nome completo');
    const saveButton = screen.getByRole('button', {
      name: 'Salvar alterações',
    }) as HTMLButtonElement;

    fireEvent.change(nameInput, { target: { value: 'Maria Nova' } });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(toastErrorSpy).toHaveBeenCalledWith(MESSAGES.internal);
    });
    expect(saveButton.disabled).toBe(false);
  });

  it('reseta o campo Nome completo quando o usuário da sessão muda', async () => {
    renderProfile();

    const nameInput = screen.getByLabelText('Nome completo') as HTMLInputElement;
    expect(nameInput.value).toBe('Maria Silva');

    useAuthStore.getState().setSession(MOCK_TOKEN, OTHER_USER, true);

    await waitFor(() => {
      expect(nameInput.value).toBe('Bruno Costa');
    });
  });
});
