import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { type Env } from './env';

const JSON_BODY_LIMIT = '100kb';
const ALLOWED_CORS_METHODS = ['GET', 'POST', 'OPTIONS'];
const OPEN_CORS_ORIGIN = '*';
const HEALTH_PATH = '/health';
const HTTP_STATUS_OK = 200;
const HEALTH_PAYLOAD = { status: 'ok' } as const;

export interface CreateAppOptions {
  nodeEnv: Env['NODE_ENV'];
  corsOrigin: Env['CORS_ORIGIN'];
}

function buildHelmetOptions(nodeEnv: Env['NODE_ENV']) {
  if (nodeEnv === 'production') {
    return undefined;
  }

  return { contentSecurityPolicy: false };
}

function resolveCorsOrigin(origins: Env['CORS_ORIGIN']): string | string[] {
  if (origins.length === 0) {
    return OPEN_CORS_ORIGIN;
  }

  return origins;
}

export function createApp(options: CreateAppOptions): Express {
  const app = express();

  app.use(helmet(buildHelmetOptions(options.nodeEnv)));
  app.use(
    cors({
      origin: resolveCorsOrigin(options.corsOrigin),
      methods: ALLOWED_CORS_METHODS,
      credentials: false,
    }),
  );
  app.use(express.json({ limit: JSON_BODY_LIMIT }));

  app.get(HEALTH_PATH, (_req, res) => {
    res.status(HTTP_STATUS_OK).json(HEALTH_PAYLOAD);
  });

  return app;
}
