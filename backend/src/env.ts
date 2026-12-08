import dotenv from 'dotenv';
import { z } from 'zod';

const EXAMPLE_JWT_SECRET = 'dev-segredo-de-exemplo-troque-em-producao';

const MIN_JWT_SECRET_LENGTH = {
  development: 1,
  test: 1,
  production: 32,
} as const;

const RECOMMENDED_MIN_JWT_SECRET_LENGTH = 32;

const portSchema = z
  .string()
  .optional()
  .transform((value, ctx) => {
    if (value === undefined) {
      return 4000;
    }

    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) {
      ctx.addIssue({
        code: 'custom',
        message: 'deve ser um número inteiro entre 1 e 65535',
      });
      return z.NEVER;
    }

    const parsed = Number(trimmed);
    if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > 65535) {
      ctx.addIssue({
        code: 'custom',
        message: 'deve ser um número inteiro entre 1 e 65535',
      });
      return z.NEVER;
    }

    return parsed;
  });

const corsOriginSchema = z
  .string()
  .optional()
  .transform((value) => {
    if (!value) {
      return [] as string[];
    }

    return value
      .split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0);
  });

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'], {
        error: 'deve ser development, test ou production',
      })
      .default('production'),
    JWT_SECRET: z
      .string({ error: 'obrigatória e não pode ser vazia' })
      .min(1, 'obrigatória e não pode ser vazia')
      .refine((value) => value.trim().length > 0, {
        message: 'obrigatória e não pode ser vazia',
      }),
    DATABASE_URL: z
      .string({ error: 'obrigatória e não pode ser vazia' })
      .trim()
      .min(1, 'obrigatória e não pode ser vazia'),
    PORT: portSchema,
    CORS_ORIGIN: corsOriginSchema,
    JWT_EXPIRES_IN: z
      .string({ error: 'deve ser uma string não vazia' })
      .trim()
      .min(1, 'não pode ser vazia')
      .default('7d'),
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

export function parseEnv(source: EnvSource): ParseEnvResult {
  const result = envSchema.safeParse(source);

  if (
    result.success &&
    result.data.NODE_ENV === 'development' &&
    result.data.JWT_SECRET.length < RECOMMENDED_MIN_JWT_SECRET_LENGTH
  ) {
    console.warn(
      '[env] Aviso: JWT_SECRET tem menos de 32 caracteres em development. Use um segredo forte em produção.',
    );
  }

  return result;
}

let cachedEnv: Env | null = null;

export function loadEnv(): Env {
  if (process.env.NODE_ENV !== 'test') {
    dotenv.config({ quiet: true });
  }

  const result = parseEnv(process.env);

  if (!result.success) {
    console.error('[env] Variáveis de ambiente inválidas:');
    for (const issue of result.error.issues) {
      const variable = issue.path.length > 0 ? issue.path.join('.') : 'ambiente';
      console.error(`- ${variable}: ${issue.message}`);
    }
    process.exit(1);
  }

  cachedEnv = result.data;
  return result.data;
}

export const env: Env =
  process.env.NODE_ENV === 'test'
    ? new Proxy({} as Env, {
        get(_target, prop: keyof Env) {
          const current = cachedEnv ?? loadEnv();
          return current[prop];
        },
      })
    : loadEnv();
