import 'reflect-metadata';
import { env } from './env';
import { createApp } from './app';
import { logger } from './lib/logger';

const FATAL_EXIT_CODE = 1;

type UnhandledErrorSource = 'unhandledRejection' | 'uncaughtException' | 'server.error';

function toError(error: unknown): Error {
  if (error instanceof Error) {
    return error;
  }

  return new Error(String(error));
}

function logUnhandledAndExit(source: UnhandledErrorSource, error: unknown): void {
  const normalizedError = toError(error);

  logger.error('error.unhandled', {
    source,
    message: normalizedError.message,
    stack: normalizedError.stack,
  });

  process.exit(FATAL_EXIT_CODE);
}

function registerProcessErrorHandlers(): void {
  process.on('unhandledRejection', (reason) => {
    logUnhandledAndExit('unhandledRejection', reason);
  });

  process.on('uncaughtException', (error) => {
    logUnhandledAndExit('uncaughtException', error);
  });
}

function startServer(): void {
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
}

registerProcessErrorHandlers();
startServer();
