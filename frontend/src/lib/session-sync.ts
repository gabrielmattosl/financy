import { SESSION_STORAGE_KEY } from '@/store/auth';

export function registerSessionSync(): () => void {
  function handlePageShow(event: PageTransitionEvent) {
    if (!event.persisted) {
      return;
    }

    window.location.reload();
  }

  function handleStorage(event: StorageEvent) {
    if (event.key !== SESSION_STORAGE_KEY) {
      return;
    }

    window.location.reload();
  }

  window.addEventListener('pageshow', handlePageShow);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener('pageshow', handlePageShow);
    window.removeEventListener('storage', handleStorage);
  };
}
