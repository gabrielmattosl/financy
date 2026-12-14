import { z } from 'zod';

const envSchema = z.object({
  VITE_BACKEND_URL: z.url(),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: Record<string, unknown>): Env {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    throw new Error(
      'Variável de ambiente VITE_BACKEND_URL ausente ou inválida. Configure uma URL válida em frontend/.env.',
    );
  }

  return result.data;
}

export const env = parseEnv(import.meta.env);
