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

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isCheckingAuth: false,
  setSession: (token, user) => set({ token, user }),
  clearSession: () => set({ token: null, user: null }),
}));
