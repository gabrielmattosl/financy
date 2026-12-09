import dotenv from 'dotenv';
import { z } from 'zod';

const EXAMPLE_JWT_SECRET = 'dev-segredo-de-exemplo-troque-em-producao';
const MIN_PRODUCTION_JWT_SECRET_LENGTH = 32;
const DEFAULT_PORT = 4000;
const MIN_PORT = 1;
const MAX_PORT = 65535;
const DEFAULT_JWT_EXPIRES_IN = '7d';
const FATAL_EXIT_CODE = 1;
const DIGITS_ONLY_PATTERN = /^\d+$/;

const REQUIRED_FIELD_MESSAGE = 'obrigatória e não pode ser vazia';
const PORT_ERROR_MESSAGE = `deve ser um número inteiro entre ${MIN_PORT} e ${MAX_PORT}`;

const MIN_JWT_SECRET_LENGTH = {
  development: 1,
  test: 1,
  production: MIN_PRODUCTION_JWT_SECRET_LENGTH,
} as const;

const portSchema = z
  .string()
  .trim()
  .regex(DIGITS_ONLY_PATTERN, PORT_ERROR_MESSAGE)
  .transform(Number)
  .pipe(
    z
      .number()
      .int(PORT_ERROR_MESSAGE)
      .min(MIN_PORT, PORT_ERROR_MESSAGE)
      .max(MAX_PORT, PORT_ERROR_MESSAGE),
  )
  .default(DEFAULT_PORT);

function parseCorsOrigins(value: string): string[] {
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}

const corsOriginSchema = z.string().default('').transform(parseCorsOrigins);

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'], {
        error: 'deve ser development, test ou production',
      })
      .default('production'),
    JWT_SECRET: z
      .string({ error: REQUIRED_FIELD_MESSAGE })
      .refine((value) => value.trim().length > 0, {
        message: REQUIRED_FIELD_MESSAGE,
      }),
    DATABASE_URL: z.string({ error: REQUIRED_FIELD_MESSAGE }).trim().min(1, REQUIRED_FIELD_MESSAGE),
    PORT: portSchema,
    CORS_ORIGIN: corsOriginSchema,
    JWT_EXPIRES_IN: z
      .string({ error: 'deve ser uma string não vazia' })
      .trim()
      .min(1, 'não pode ser vazia')
      .default(DEFAULT_JWT_EXPIRES_IN),
  })
  .superRefine((data, ctx) => {
    const minLength = MIN_JWT_SECRET_LENGTH[data.NODE_ENV];

    if (data.JWT_SECRET.length < minLength) {
      ctx.addIssue({
        code: 'custom',
        path: ['JWT_SECRET'],
        message: `deve ter no mínimo ${minLength} caracteres em ${data.NODE_ENV}`,
      });
    }

    if (data.NODE_ENV === 'production' && data.JWT_SECRET === EXAMPLE_JWT_SECRET) {
      ctx.addIssue({
        code: 'custom',
        path: ['JWT_SECRET'],
        message: 'não pode usar o valor de exemplo em production',
      });
    }
  });

export type Env = z.infer<typeof envSchema>;
export type EnvSource = Record<string, string | undefined>;
export type ParseEnvResult = z.ZodSafeParseResult<Env>;

function warnIfWeakDevSecret(parsed: Env): void {
  if (
    parsed.NODE_ENV !== 'development' ||
    parsed.JWT_SECRET.length >= MIN_PRODUCTION_JWT_SECRET_LENGTH
  ) {
    return;
  }

  console.warn(
    `[env] Aviso: JWT_SECRET tem menos de ${MIN_PRODUCTION_JWT_SECRET_LENGTH} caracteres em development. Use um segredo forte em produção.`,
  );
}

function logEnvIssues(issues: z.ZodError['issues']): void {
  console.error('[env] Variáveis de ambiente inválidas:');

  for (const issue of issues) {
    const variable = issue.path.length > 0 ? issue.path.join('.') : 'ambiente';
    console.error(`- ${variable}: ${issue.message}`);
  }
}

export function parseEnv(source: EnvSource): ParseEnvResult {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    return result;
  }

  warnIfWeakDevSecret(result.data);
  return result;
}

let cachedEnv: Env | null = null;

export function loadEnv(): Env {
  if (process.env.NODE_ENV !== 'test') {
    dotenv.config({ quiet: true });
  }

  const result = parseEnv(process.env);

  if (!result.success) {
    logEnvIssues(result.error.issues);
    process.exit(FATAL_EXIT_CODE);
  }

  cachedEnv = result.data;
  return result.data;
}

function createLazyEnvProxy(): Env {
  return new Proxy({} as Env, {
    get(_target, prop: keyof Env) {
      const current = cachedEnv ?? loadEnv();
      return current[prop];
    },
  });
}

export const env: Env = process.env.NODE_ENV === 'test' ? createLazyEnvProxy() : loadEnv();
