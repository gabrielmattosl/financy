import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { PrismaClient } from '@prisma/client';
import { createPrismaClient } from '../../src/lib/prisma';

const BACKEND_ROOT = path.resolve(__dirname, '../..');
const PRISMA_CLI_ENTRY = require.resolve('prisma/build/index.js');
const TEMP_DIR_PREFIX = 'financy-test-db-';
const TEST_DB_FILENAME = 'test.db';
const PRISMA_DEPLOY_ARGS = ['migrate', 'deploy'] as const;

export interface TestDatabase {
  prisma: PrismaClient;
  databaseUrl: string;
  cleanup: () => Promise<void>;
}

interface TempDbLocation {
  tempDir: string;
  databaseUrl: string;
}

function createTempDbLocation(): TempDbLocation {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), TEMP_DIR_PREFIX));
  const dbFilePath = path.join(tempDir, TEST_DB_FILENAME);

  return {
    tempDir,
    databaseUrl: `file:${dbFilePath}`,
  };
}

function applyMigrations(databaseUrl: string): void {
  execFileSync(process.execPath, [PRISMA_CLI_ENTRY, ...PRISMA_DEPLOY_ARGS], {
    cwd: BACKEND_ROOT,
    env: {
      ...process.env,
      DATABASE_URL: databaseUrl,
      NODE_ENV: 'test',
    },
    stdio: 'pipe',
  });
}

function removeTempDir(tempDir: string): void {
  fs.rmSync(tempDir, { recursive: true, force: true });
}

export function createTestDatabase(): TestDatabase {
  const { tempDir, databaseUrl } = createTempDbLocation();

  try {
    applyMigrations(databaseUrl);
  } catch (error) {
    removeTempDir(tempDir);
    throw error;
  }

  const prisma = createPrismaClient(databaseUrl);

  async function cleanup(): Promise<void> {
    try {
      await prisma.$disconnect();
    } finally {
      removeTempDir(tempDir);
    }
  }

  return {
    prisma,
    databaseUrl,
    cleanup,
  };
}
