import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseEnv, type EnvSource } from '../../src/env';

const STRONG_TEST_SECRET = 'segredo-de-teste-com-mais-de-trinta-e-dois-caracteres-1234';
const EXAMPLE_SECRET = 'dev-segredo-de-exemplo-troque-em-producao';

function makeEnv(overrides: EnvSource = {}): EnvSource {
  return {
    NODE_ENV: 'test',
    JWT_SECRET: STRONG_TEST_SECRET,
    DATABASE_URL: 'file:./test.db',
    ...overrides,
  };
}

describe('parseEnv', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('recusa quando JWT_SECRET está faltando', () => {
    const result = parseEnv(makeEnv({ JWT_SECRET: undefined }));

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes('JWT_SECRET'))).toBe(true);
    }
  });

  it('recusa quando DATABASE_URL está faltando', () => {
    const result = parseEnv(makeEnv({ DATABASE_URL: undefined }));

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes('DATABASE_URL'))).toBe(true);
    }
  });

  it('aceita JWT_SECRET curto em development e em test', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    const devResult = parseEnv(
      makeEnv({
        NODE_ENV: 'development',
        JWT_SECRET: 'curto',
      }),
    );
    expect(devResult.success).toBe(true);
    expect(warnSpy).toHaveBeenCalledTimes(1);

    warnSpy.mockClear();

    const testResult = parseEnv(
      makeEnv({
        NODE_ENV: 'test',
        JWT_SECRET: 'curto',
      }),
    );
    expect(testResult.success).toBe(true);
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('recusa JWT_SECRET curto em production', () => {
    const result = parseEnv(
      makeEnv({
        NODE_ENV: 'production',
        JWT_SECRET: 'segredo-curto-31-caracteres-123',
      }),
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes('JWT_SECRET'))).toBe(true);
    }
  });

  it('recusa o valor de exemplo do .env.example em production mesmo com 32+ caracteres', () => {
    expect(EXAMPLE_SECRET.length).toBeGreaterThanOrEqual(32);

    const result = parseEnv(
      makeEnv({
        NODE_ENV: 'production',
        JWT_SECRET: EXAMPLE_SECRET,
      }),
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes('JWT_SECRET'))).toBe(true);
    }
  });

  it('assume NODE_ENV=production quando omitido e recusa segredo curto', () => {
    const shortResult = parseEnv(
      makeEnv({
        NODE_ENV: undefined,
        JWT_SECRET: 'segredo-curto',
      }),
    );
    expect(shortResult.success).toBe(false);

    const validResult = parseEnv(
      makeEnv({
        NODE_ENV: undefined,
        JWT_SECRET: STRONG_TEST_SECRET,
      }),
    );
    expect(validResult.success).toBe(true);
    if (validResult.success) {
      expect(validResult.data.NODE_ENV).toBe('production');
    }
  });

  it('recusa JWT_SECRET vazio em qualquer ambiente', () => {
    for (const nodeEnv of ['development', 'test', 'production'] as const) {
      for (const emptySecret of ['', '   ']) {
        const result = parseEnv(
          makeEnv({
            NODE_ENV: nodeEnv,
            JWT_SECRET: emptySecret,
          }),
        );

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues.some((issue) => issue.path.includes('JWT_SECRET'))).toBe(true);
        }
      }
    }
  });

  it('usa PORT=4000 quando omitido e recusa valores inválidos de PORT', () => {
    const defaultPort = parseEnv(makeEnv({ PORT: undefined }));
    expect(defaultPort.success).toBe(true);
    if (defaultPort.success) {
      expect(defaultPort.data.PORT).toBe(4000);
    }

    const customPort = parseEnv(makeEnv({ PORT: '8080' }));
    expect(customPort.success).toBe(true);
    if (customPort.success) {
      expect(customPort.data.PORT).toBe(8080);
    }

    for (const invalidPort of ['', 'abc', '0', '-1', '3.14', '70000', '4000abc']) {
      const result = parseEnv(makeEnv({ PORT: invalidPort }));
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.some((issue) => issue.path.includes('PORT'))).toBe(true);
      }
    }
  });

  it('não expõe o valor do segredo nas mensagens de erro', () => {
    const shortSecret = 'segredo-sensivel-curto';
    const shortResult = parseEnv(
      makeEnv({
        NODE_ENV: 'production',
        JWT_SECRET: shortSecret,
      }),
    );

    expect(shortResult.success).toBe(false);
    if (!shortResult.success) {
      const serializedErrors = JSON.stringify(shortResult.error.issues);
      expect(serializedErrors).not.toContain(shortSecret);
    }

    const exampleResult = parseEnv(
      makeEnv({
        NODE_ENV: 'production',
        JWT_SECRET: EXAMPLE_SECRET,
      }),
    );

    expect(exampleResult.success).toBe(false);
    if (!exampleResult.success) {
      const serializedErrors = JSON.stringify(exampleResult.error.issues);
      expect(serializedErrors).not.toContain(EXAMPLE_SECRET);
    }
  });

  it('emite aviso em development com segredo curto sem imprimir o valor do segredo', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const shortSecret = 'meu-segredo-dev-curto';

    const result = parseEnv(
      makeEnv({
        NODE_ENV: 'development',
        JWT_SECRET: shortSecret,
      }),
    );

    expect(result.success).toBe(true);
    expect(warnSpy).toHaveBeenCalledTimes(1);
    const warningOutput = warnSpy.mock.calls.flat().join(' ');
    expect(warningOutput).not.toContain(shortSecret);
  });

  it('aplica padrões para JWT_EXPIRES_IN e CORS_ORIGIN e separa lista de origens', () => {
    const defaultsResult = parseEnv(
      makeEnv({
        JWT_EXPIRES_IN: undefined,
        CORS_ORIGIN: undefined,
      }),
    );

    expect(defaultsResult.success).toBe(true);
    if (defaultsResult.success) {
      expect(defaultsResult.data.JWT_EXPIRES_IN).toBe('7d');
      expect(defaultsResult.data.CORS_ORIGIN).toEqual([]);
    }

    const emptyCors = parseEnv(makeEnv({ CORS_ORIGIN: '' }));
    expect(emptyCors.success).toBe(true);
    if (emptyCors.success) {
      expect(emptyCors.data.CORS_ORIGIN).toEqual([]);
    }

    const listCors = parseEnv(
      makeEnv({ CORS_ORIGIN: 'http://localhost:5173, https://financy.example.com' }),
    );
    expect(listCors.success).toBe(true);
    if (listCors.success) {
      expect(listCors.data.CORS_ORIGIN).toEqual([
        'http://localhost:5173',
        'https://financy.example.com',
      ]);
    }
  });
});
