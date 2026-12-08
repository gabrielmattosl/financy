import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { type Env } from './env';

export interface CreateAppOptions {
  nodeEnv: Env['NODE_ENV'];
  corsOrigin: Env['CORS_ORIGIN'];
}

export function createApp(options: CreateAppOptions): Express {
  const app = express();
  const isProduction = options.nodeEnv === 'production';

  app.use(helmet(isProduction ? undefined : { contentSecurityPolicy: false }));

  app.use(
    cors({
      origin: options.corsOrigin.length === 0 ? '*' : options.corsOrigin,
      methods: ['GET', 'POST', 'OPTIONS'],
      credentials: false,
    }),
  );

  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  return app;
}
