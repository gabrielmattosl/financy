import 'reflect-metadata';
import { env } from './env';
import { createApp } from './app';
import { logger } from './lib/logger';

function logUnhandledAndExit(
  source: 'unhandledRejection' | 'uncaughtException' | 'server.error',
  error: unknown,
): void {
  const err = error instanceof Error ? error : new Error(String(error));

  logger.error('error.unhandled', {
    source,
    message: err.message,
    stack: err.stack,
  });

  process.exit(1);
}

process.on('unhandledRejection', (reason) => {
  logUnhandledAndExit('unhandledRejection', reason);
});

process.on('uncaughtException', (error) => {
  logUnhandledAndExit('uncaughtException', error);
});

const app = createApp({
  nodeEnv: env.NODE_ENV,
  corsOrigin: env.CORS_ORIGIN,
});

const server = app.listen(env.PORT, () => {
  logger.info('server.started', {
    port: env.PORT,
    env: env.NODE_ENV,
  });
});

server.on('error', (error) => {
  logUnhandledAndExit('server.error', error);
});
