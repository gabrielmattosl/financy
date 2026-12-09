import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { PrismaClient } from '@prisma/client';
import { createPrismaClient } from '../../src/lib/prisma';

const BACKEND_ROOT = path.resolve(__dirname, '../..');
const PRISMA_CLI_ENTRY = require.resolve('prisma/build/index.js');

export interface TestDatabase {
  prisma: PrismaClient;
  databaseUrl: string;
  cleanup: () => Promise<void>;
}

export function createTestDatabase(): TestDatabase {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'financy-test-db-'));
  const dbFilePath = path.join(tempDir, 'test.db');
  const databaseUrl = `file:${dbFilePath}`;

  execFileSync(process.execPath, [PRISMA_CLI_ENTRY, 'migrate', 'deploy'], {
    cwd: BACKEND_ROOT,
    env: {
      ...process.env,
      DATABASE_URL: databaseUrl,
      NODE_ENV: 'test',
    },
    stdio: 'pipe',
  });

  const prisma = createPrismaClient(databaseUrl);

  async function cleanup(): Promise<void> {
    await prisma.$disconnect();
    fs.rmSync(tempDir, { recursive: true, force: true });
  }

  return {
    prisma,
    databaseUrl,
    cleanup,
  };
}
