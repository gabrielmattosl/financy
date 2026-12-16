import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { TRANSACTION_FILTERS_STORAGE_KEY } from '@/lib/transaction-filters';
import { type AuthUser, readStoredSession, SESSION_STORAGE_KEY, useAuthStore } from '@/store/auth';

const MOCK_USER: AuthUser = {
  id: 'user-1',
  name: 'Maria Silva',
  email: 'maria@exemplo.com',
};

const OTHER_USER: AuthUser = {
  id: 'user-2',
  name: 'João Souza',
  email: 'joao@exemplo.com',
};

function resetAll() {
  localStorage.clear();
  sessionStorage.clear();
  useAuthStore.setState({
    token: null,
    user: null,
    isCheckingAuth: false,
  });
}

beforeEach(() => {
  resetAll();
});

afterEach(() => {
  resetAll();
});

describe('useAuthStore — persistência da sessão', () => {
  it('grava somente no localStorage quando remember = true', () => {
    useAuthStore.getState().setSession('token-local', MOCK_USER, true);

    expect(useAuthStore.getState().token).toBe('token-local');
    expect(useAuthStore.getState().user).toEqual(MOCK_USER);
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBe(
      JSON.stringify({ token: 'token-local', user: MOCK_USER }),
    );
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });

  it('grava somente no sessionStorage quando remember = false', () => {
    useAuthStore.getState().setSession('token-session', MOCK_USER, false);

    expect(useAuthStore.getState().token).toBe('token-session');
    expect(useAuthStore.getState().user).toEqual(MOCK_USER);
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBe(
      JSON.stringify({ token: 'token-session', user: MOCK_USER }),
    );
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });

  it('limpa o localStorage ao trocar de remember = true para false', () => {
    useAuthStore.getState().setSession('token-1', MOCK_USER, true);
    useAuthStore.getState().setSession('token-2', OTHER_USER, false);

    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBe(
      JSON.stringify({ token: 'token-2', user: OTHER_USER }),
    );
  });

  it('limpa o sessionStorage ao trocar de remember = false para true', () => {
    useAuthStore.getState().setSession('token-1', MOCK_USER, false);
    useAuthStore.getState().setSession('token-2', OTHER_USER, true);

    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBe(
      JSON.stringify({ token: 'token-2', user: OTHER_USER }),
    );
  });

  it('clearSession limpa os dois storages, apaga filtros de transações e zera o estado', () => {
    localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ token: 'token-local', user: MOCK_USER }),
    );
    sessionStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ token: 'token-session', user: OTHER_USER }),
    );
    sessionStorage.setItem(
      TRANSACTION_FILTERS_STORAGE_KEY,
      JSON.stringify({
        search: 'aluguel',
        type: 'EXPENSE',
        category: 'cat-1',
        month: 11,
        year: 2026,
        page: 2,
      }),
    );
    useAuthStore.setState({ token: 'token-local', user: MOCK_USER, isCheckingAuth: true });

    expect(sessionStorage.getItem(TRANSACTION_FILTERS_STORAGE_KEY)).not.toBeNull();

    useAuthStore.getState().clearSession();

    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(TRANSACTION_FILTERS_STORAGE_KEY)).toBeNull();
    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().isCheckingAuth).toBe(false);
  });
});

describe('readStoredSession — inicialização e dados corrompidos', () => {
  it('lê localStorage antes de sessionStorage quando ambos existem', () => {
    localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ token: 'token-local', user: MOCK_USER }),
    );
    sessionStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ token: 'token-session', user: OTHER_USER }),
    );

    expect(readStoredSession()).toEqual({ token: 'token-local', user: MOCK_USER });
  });

  it('lê sessionStorage quando localStorage está vazio', () => {
    sessionStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ token: 'token-session', user: OTHER_USER }),
    );

    expect(readStoredSession()).toEqual({ token: 'token-session', user: OTHER_USER });
  });

  it.each<[string, string]>([
    ['JSON inválido', '{invalido'],
    ['sem campo token', JSON.stringify({ user: MOCK_USER })],
    ['token vazio', JSON.stringify({ token: '', user: MOCK_USER })],
    ['token não string', JSON.stringify({ token: 123, user: MOCK_USER })],
    ['user ausente', JSON.stringify({ token: 'token-ok' })],
  ])('descarta e limpa dado corrompido no localStorage (%s)', (_label, raw) => {
    localStorage.setItem(SESSION_STORAGE_KEY, raw);

    expect(readStoredSession()).toBeNull();
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();

    // Caso de controle: mesma chave com JSON válido retorna a sessão
    localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ token: 'token-valido', user: MOCK_USER }),
    );
    expect(readStoredSession()).toEqual({ token: 'token-valido', user: MOCK_USER });
  });

  it('descarta localStorage corrompido e aproveita sessão válida no sessionStorage', () => {
    localStorage.setItem(SESSION_STORAGE_KEY, 'corrompido');
    sessionStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ token: 'token-session', user: OTHER_USER }),
    );

    expect(readStoredSession()).toEqual({ token: 'token-session', user: OTHER_USER });
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });
});
