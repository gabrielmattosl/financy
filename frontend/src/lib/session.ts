import { toast } from 'sonner';

import { ERROR_MESSAGES } from '@/lib/constants';
import { isUnauthenticatedError } from '@/lib/graphql-errors';
import { type AuthUser, useAuthStore } from '@/store/auth';

export const SESSION_CHECK_TIMEOUT_MS = 10_000;

export type FetchMeFn = (signal: AbortSignal) => Promise<AuthUser>;

async function runWithAbortTimeout<T>(
  task: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
): Promise<T> {
  const controller = new AbortController();
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timeoutId = setTimeout(() => {
      controller.abort();
      reject(new Error('SESSION_CHECK_TIMEOUT'));
    }, timeoutMs);
  });

  try {
    return await Promise.race([task(controller.signal), timeoutPromise]);
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }
}

export async function verifySession(fetchMe: FetchMeFn): Promise<void> {
  const { token, setCheckingAuth } = useAuthStore.getState();

  if (!token) {
    setCheckingAuth(false);
    return;
  }

  setCheckingAuth(true);

  try {
    const user = await runWithAbortTimeout(fetchMe, SESSION_CHECK_TIMEOUT_MS);
    useAuthStore.getState().updateUser(user);
    useAuthStore.getState().setCheckingAuth(false);
  } catch (error) {
    if (isUnauthenticatedError(error)) {
      useAuthStore.getState().clearSession();
      return;
    }

    toast.error(ERROR_MESSAGES.internal);
    useAuthStore.getState().setCheckingAuth(false);
  }
}
