import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { toast } from 'sonner';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createUnauthenticatedHandler, SESSION_EXPIRED_TOAST_ID } from '@/lib/apollo';
import { type AuthUser, useAuthStore } from '@/store/auth';

vi.mock('@/lib/env', () => ({
  env: {
    VITE_BACKEND_URL: 'http://localhost:4000/graphql',
  },
}));

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
  },
}));

const MOCK_USER: AuthUser = {
  id: 'user-1',
  name: 'Maria Silva',
  email: 'maria@exemplo.com',
};

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  sessionStorage.clear();
  useAuthStore.getState().setSession('active-token', MOCK_USER, true);
});

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  useAuthStore.setState({ token: null, user: null, isCheckingAuth: false });
});

describe('createUnauthenticatedHandler — link de erro do Apollo', () => {
  it('executa limpeza, clearStore, navegação e toast fixo uma única vez mesmo com erros simultâneos', async () => {
    const clearStore = vi.fn(async () => {});
    const navigateToLogin = vi.fn();
    const handleError = createUnauthenticatedHandler({ clearStore, navigateToLogin });

    const unauthError = new CombinedGraphQLErrors({
      errors: [
        {
          message: 'Sua sessão expirou. Entre novamente.',
          extensions: { code: 'UNAUTHENTICATED' },
        },
      ],
    });

    await Promise.all([handleError(unauthError), handleError(unauthError)]);

    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
    expect(clearStore).toHaveBeenCalledTimes(1);
    expect(navigateToLogin).toHaveBeenCalledTimes(1);
    expect(toast.error).toHaveBeenCalledTimes(1);
    expect(toast.error).toHaveBeenCalledWith('Sua sessão expirou. Entre novamente.', {
      id: SESSION_EXPIRED_TOAST_ID,
    });
  });

  it('ignora outros códigos GraphQL e mantém a sessão (caso de controle)', async () => {
    const clearStore = vi.fn(async () => {});
    const navigateToLogin = vi.fn();
    const handleError = createUnauthenticatedHandler({ clearStore, navigateToLogin });

    const internalError = new CombinedGraphQLErrors({
      errors: [
        {
          message: 'Erro interno.',
          extensions: { code: 'INTERNAL' },
        },
      ],
    });

    await handleError(internalError);

    expect(useAuthStore.getState().token).toBe('active-token');
    expect(clearStore).not.toHaveBeenCalled();
    expect(navigateToLogin).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
  });
});
