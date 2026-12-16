import { z } from 'zod';
import { create } from 'zustand';

import type { User } from '@/graphql/types';
import { clearTransactionFilters } from '@/lib/transaction-filters';

export type AuthUser = Pick<User, 'id' | 'name' | 'email'>;

export interface StoredSession {
  token: string;
  user: AuthUser;
}

export const SESSION_STORAGE_KEY = 'financy.session';

const storedSessionSchema = z.object({
  token: z.string().min(1),
  user: z.object({
    id: z.string().min(1),
    name: z.string(),
    email: z.string(),
  }),
});

function writeSession(storage: Storage, session: StoredSession) {
  storage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

function clearAllStorages() {
  localStorage.removeItem(SESSION_STORAGE_KEY);
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
  clearTransactionFilters();
}

function readFromStorage(storage: Storage): StoredSession | null {
  const raw = storage.getItem(SESSION_STORAGE_KEY);

  if (!raw) {
    return null;
  }

  try {
    const parsed = storedSessionSchema.safeParse(JSON.parse(raw));

    if (parsed.success) {
      return parsed.data;
    }
  } catch {
    // Dado corrompido será descartado abaixo.
  }

  storage.removeItem(SESSION_STORAGE_KEY);
  return null;
}

export function readStoredSession(): StoredSession | null {
  return readFromStorage(localStorage) ?? readFromStorage(sessionStorage);
}

function findActiveStorage(): Storage | null {
  if (localStorage.getItem(SESSION_STORAGE_KEY) !== null) {
    return localStorage;
  }

  if (sessionStorage.getItem(SESSION_STORAGE_KEY) !== null) {
    return sessionStorage;
  }

  return null;
}

export interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isCheckingAuth: boolean;
  setSession: (token: string, user: AuthUser, remember: boolean) => void;
  updateUser: (user: AuthUser) => void;
  setCheckingAuth: (isChecking: boolean) => void;
  clearSession: () => void;
}

const initialSession = readStoredSession();

export const useAuthStore = create<AuthState>((set, get) => ({
  token: initialSession?.token ?? null,
  user: initialSession?.user ?? null,
  isCheckingAuth: Boolean(initialSession),
  setSession: (token, user, remember) => {
    const target = remember ? localStorage : sessionStorage;
    const other = remember ? sessionStorage : localStorage;

    writeSession(target, { token, user });
    other.removeItem(SESSION_STORAGE_KEY);
    set({ token, user });
  },
  updateUser: (user) => {
    const { token } = get();
    const activeStorage = findActiveStorage();

    if (token && activeStorage) {
      writeSession(activeStorage, { token, user });
    }

    set({ user });
  },
  setCheckingAuth: (isChecking) => set({ isCheckingAuth: isChecking }),
  clearSession: () => {
    clearAllStorages();
    set({ token: null, user: null, isCheckingAuth: false });
  },
}));
