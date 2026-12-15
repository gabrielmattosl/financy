import { toast } from 'sonner';

import { ERROR_MESSAGES } from '@/lib/constants';
import { isUnauthenticatedError } from '@/lib/graphql-errors';
import { type AuthUser, useAuthStore } from '@/store/auth';

export const SESSION_CHECK_TIMEOUT_MS = 10_000;

export type FetchMeFn = (signal: AbortSignal) => Promise<AuthUser>;

export async function verifySession(fetchMe: FetchMeFn): Promise<void> {
  const store = useAuthStore.getState();

  if (!store.token) {
    store.setCheckingAuth(false);
    return;
  }

  store.setCheckingAuth(true);

  const controller = new AbortController();
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timeoutId = setTimeout(() => {
      controller.abort();
      reject(new Error('SESSION_CHECK_TIMEOUT'));
    }, SESSION_CHECK_TIMEOUT_MS);
  });

  try {
    const user = await Promise.race([fetchMe(controller.signal), timeoutPromise]);
    useAuthStore.getState().updateUser(user);
    useAuthStore.getState().setCheckingAuth(false);
  } catch (error) {
    if (isUnauthenticatedError(error)) {
      useAuthStore.getState().clearSession();
      return;
    }

    toast.error(ERROR_MESSAGES.internal);
    useAuthStore.getState().setCheckingAuth(false);
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }
}
