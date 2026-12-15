import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

const TEST_TIMEOUT_MS = 15_000;
const HOOK_TIMEOUT_MS = 30_000;

export default defineConfig({
  plugins: [
    swc.vite({
      module: { type: 'es6' },
    }),
  ],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    testTimeout: TEST_TIMEOUT_MS,
    hookTimeout: HOOK_TIMEOUT_MS,
  },
});
