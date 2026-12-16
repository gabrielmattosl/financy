import { afterEach, describe, expect, it, vi } from 'vitest';

import { registerSessionSync } from '@/lib/session-sync';
import { SESSION_STORAGE_KEY } from '@/store/auth';

function stubLocationReload() {
  const reload = vi.fn();
  const originalLocation = window.location;

  Object.defineProperty(window, 'location', {
    configurable: true,
    value: {
      ...originalLocation,
      reload,
    },
  });

  return {
    reload,
    restore: () => {
      Object.defineProperty(window, 'location', {
        configurable: true,
        value: originalLocation,
      });
    },
  };
}

describe('registerSessionSync', () => {
  let cleanup: (() => void) | undefined;
  let restoreLocation: (() => void) | undefined;

  afterEach(() => {
    cleanup?.();
    cleanup = undefined;
    restoreLocation?.();
    restoreLocation = undefined;
  });

  it.each([
    { persisted: true, expectedCalls: 1 },
    { persisted: false, expectedCalls: 0 },
  ])(
    'evento pageshow com persisted=$persisted chama reload $expectedCalls vez(es)',
    ({ persisted, expectedCalls }) => {
      const stub = stubLocationReload();
      restoreLocation = stub.restore;
      cleanup = registerSessionSync();

      const event = new Event('pageshow');
      Object.defineProperty(event, 'persisted', { value: persisted });
      window.dispatchEvent(event);

      expect(stub.reload).toHaveBeenCalledTimes(expectedCalls);
    },
  );

  it.each([
    { key: SESSION_STORAGE_KEY, expectedCalls: 1 },
    { key: 'outra.chave', expectedCalls: 0 },
  ])(
    'evento storage com key="$key" chama reload $expectedCalls vez(es)',
    ({ key, expectedCalls }) => {
      const stub = stubLocationReload();
      restoreLocation = stub.restore;
      cleanup = registerSessionSync();

      const event = new StorageEvent('storage', { key });
      window.dispatchEvent(event);

      expect(stub.reload).toHaveBeenCalledTimes(expectedCalls);
    },
  );
});
