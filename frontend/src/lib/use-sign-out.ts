import { useApolloClient } from '@apollo/client/react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

import { ROUTES } from '@/lib/constants';
import { useAuthStore } from '@/store/auth';

export function useSignOut() {
  const client = useApolloClient();
  const navigate = useNavigate();

  return async function signOut() {
    toast.dismiss();
    useAuthStore.getState().clearSession();
    await client.clearStore();
    await navigate(ROUTES.home, { replace: true });
  };
}
