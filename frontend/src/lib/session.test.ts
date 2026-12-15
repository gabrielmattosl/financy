import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { toast } from 'sonner';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SESSION_CHECK_TIMEOUT_MS, verifySession } from '@/lib/session';
import { type AuthUser, SESSION_STORAGE_KEY, useAuthStore } from '@/store/auth';

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
  },
}));

const INITIAL_USER: AuthUser = {
  id: 'user-1',
  name: 'Maria',
  email: 'maria@exemplo.com',
};

const UPDATED_USER: AuthUser = {
  id: 'user-1',
  name: 'Maria Silva',
  email: 'maria@exemplo.com',
};

const INTERNAL_ERROR_MESSAGE = 'Não foi possível completar a ação. Tente novamente.';

function seedSession(remember = true) {
  useAuthStore.getState().setSession('valid-token', INITIAL_USER, remember);
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  localStorage.clear();
  sessionStorage.clear();
  useAuthStore.setState({ token: null, user: null, isCheckingAuth: false });
});

afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
  sessionStorage.clear();
  useAuthStore.setState({ token: null, user: null, isCheckingAuth: false });
});

describe('verifySession', () => {
  it('não chama me quando não há token salvo', async () => {
    const fetchMe = vi.fn<(_signal: AbortSignal) => Promise<AuthUser>>();

    await verifySession(fetchMe);

    expect(fetchMe).not.toHaveBeenCalled();
    expect(useAuthStore.getState().isCheckingAuth).toBe(false);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('atualiza o usuário e libera o app quando me responde ok', async () => {
    seedSession(true);
    const fetchMe = vi.fn(async () => UPDATED_USER);

    const promise = verifySession(fetchMe);
    expect(useAuthStore.getState().isCheckingAuth).toBe(true);
    await promise;

    expect(useAuthStore.getState().user).toEqual(UPDATED_USER);
    expect(useAuthStore.getState().token).toBe('valid-token');
    expect(useAuthStore.getState().isCheckingAuth).toBe(false);
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBe(
      JSON.stringify({ token: 'valid-token', user: UPDATED_USER }),
    );
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('limpa a sessão quando me responde UNAUTHENTICATED (com caso de controle)', async () => {
    seedSession(true);
    const unauthError = new CombinedGraphQLErrors({
      errors: [
        {
          message: 'Sua sessão expirou. Entre novamente.',
          extensions: { code: 'UNAUTHENTICATED' },
        },
      ],
    });
    const fetchMeError = vi.fn(async () => {
      throw unauthError;
    });

    await verifySession(fetchMeError);

    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().isCheckingAuth).toBe(false);
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
    expect(toast.error).not.toHaveBeenCalledWith(INTERNAL_ERROR_MESSAGE);

    // Caso de controle: resposta válida com o mesmo fluxo mantém a sessão
    seedSession(true);
    await verifySession(async () => UPDATED_USER);
    expect(useAuthStore.getState().token).toBe('valid-token');
    expect(useAuthStore.getState().user).toEqual(UPDATED_USER);
  });

  it('mantém a sessão e mostra toast em erro de rede (com caso de controle)', async () => {
    seedSession(false);
    const fetchMeFail = vi.fn(async () => {
      throw new Error('Failed to fetch');
    });

    await verifySession(fetchMeFail);

    expect(useAuthStore.getState().token).toBe('valid-token');
    expect(useAuthStore.getState().user).toEqual(INITIAL_USER);
    expect(useAuthStore.getState().isCheckingAuth).toBe(false);
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBe(
      JSON.stringify({ token: 'valid-token', user: INITIAL_USER }),
    );
    expect(toast.error).toHaveBeenCalledWith(INTERNAL_ERROR_MESSAGE);

    // Caso de controle: resposta válida não dispara toast
    vi.clearAllMocks();
    await verifySession(async () => UPDATED_USER);
    expect(toast.error).not.toHaveBeenCalled();
    expect(useAuthStore.getState().user).toEqual(UPDATED_USER);
  });

  it('cancela após 10 s sem resposta, mantém a sessão e mostra toast', async () => {
    seedSession(true);
    let capturedSignal: AbortSignal | undefined;

    const fetchMeHanging = vi.fn(
      (signal: AbortSignal) =>
        new Promise<AuthUser>((_resolve, reject) => {
          capturedSignal = signal;
          signal.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        }),
    );

    const promise = verifySession(fetchMeHanging);
    expect(useAuthStore.getState().isCheckingAuth).toBe(true);

    await vi.advanceTimersByTimeAsync(SESSION_CHECK_TIMEOUT_MS);
    await promise;

    expect(capturedSignal?.aborted).toBe(true);
    expect(useAuthStore.getState().token).toBe('valid-token');
    expect(useAuthStore.getState().user).toEqual(INITIAL_USER);
    expect(useAuthStore.getState().isCheckingAuth).toBe(false);
    expect(toast.error).toHaveBeenCalledWith(INTERNAL_ERROR_MESSAGE);
  });

  it('não dispara tempo limite quando responde em 9,9 s (caso de controle)', async () => {
    seedSession(true);
    let capturedSignal: AbortSignal | undefined;

    const fetchMeSlowOk = vi.fn(
      (signal: AbortSignal) =>
        new Promise<AuthUser>((resolve) => {
          capturedSignal = signal;
          setTimeout(() => resolve(UPDATED_USER), 9_900);
        }),
    );

    const promise = verifySession(fetchMeSlowOk);
    await vi.advanceTimersByTimeAsync(9_900);
    await promise;

    expect(capturedSignal?.aborted).toBe(false);
    expect(useAuthStore.getState().user).toEqual(UPDATED_USER);
    expect(useAuthStore.getState().isCheckingAuth).toBe(false);
    expect(toast.error).not.toHaveBeenCalled();
  });
});
