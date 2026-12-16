import { LogOut } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useSignOut } from '@/lib/use-sign-out';

export function Profile() {
  const signOut = useSignOut();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);

    try {
      await signOut();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <>
      <title>Perfil | Financy</title>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-800">Perfil</h1>
        <Button
          type="button"
          variant="destructive-outline"
          disabled={isSigningOut}
          onClick={handleSignOut}
        >
          {isSigningOut ? <Spinner /> : <LogOut className="size-4" aria-hidden="true" />}
          Sair da conta
        </Button>
      </div>
    </>
  );
}
