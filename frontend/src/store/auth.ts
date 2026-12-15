import { create } from 'zustand';

import type { User } from '@/graphql/types';

export type AuthUser = Pick<User, 'id' | 'name' | 'email'>;

export interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isCheckingAuth: boolean;
  setSession: (token: string, user: AuthUser) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>(() => ({
  token: null,
  user: null,
  isCheckingAuth: false,
  setSession: () => {
    throw new Error('Não implementado');
  },
  clearSession: () => {
    throw new Error('Não implementado');
  },
}));
