import 'reflect-metadata';
import { env } from './env';
import { createAppWithGraphQL } from './app';
import { logger } from './lib/logger';
import { prisma } from './lib/prisma';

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

  process.exit(1);
}

function registerProcessErrorHandlers(): void {
  process.on('unhandledRejection', (reason) => {
    logUnhandledAndExit('unhandledRejection', reason);
  });

  process.on('uncaughtException', (error) => {
    logUnhandledAndExit('uncaughtException', error);
  });
}

async function startServer(): Promise<void> {
  const { app } = await createAppWithGraphQL({
    nodeEnv: env.NODE_ENV,
    corsOrigin: env.CORS_ORIGIN,
    prisma,
    jwt: {
      secret: env.JWT_SECRET,
      expiresIn: env.JWT_EXPIRES_IN,
    },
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
void startServer();
