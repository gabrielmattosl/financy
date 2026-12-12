import { describe, expect, it } from 'vitest';
import { AppError, ERROR_CODES } from '../../src/lib/errors';
import { parseOrThrowValidation } from '../../src/lib/validation';
import {
  loginInputSchema,
  registerInputSchema,
  updateProfileInputSchema,
} from '../../src/modules/auth/auth.schemas';

function captureAppError(action: () => unknown): AppError {
  try {
    action();
  } catch (error) {
    if (error instanceof AppError) {
      return error;
    }
    throw error;
  }

  throw new Error('esperava que a função lançasse AppError');
}

describe('validação Zod de autenticação (FSD 6.1 e 6.2)', () => {
  it('normaliza nome e e-mail sem alterar nem recortar a senha no cadastro', () => {
    const parsed = parseOrThrowValidation(registerInputSchema, {
      name: '  Maria Silva  ',
      email: '  Maria.Silva@Example.COM  ',
      password: '  senha com espacos  ',
    });

    expect(parsed).toEqual({
      name: 'Maria Silva',
      email: 'maria.silva@example.com',
      password: '  senha com espacos  ',
    });
  });

  it.each([
    [
      'nome vazio',
      { name: '   ', email: 'maria@example.com', password: 'Password123' },
      'name',
      'Campo obrigatório.',
    ],
    [
      'nome com menos de 2 caracteres',
      { name: ' A ', email: 'maria@example.com', password: 'Password123' },
      'name',
      'Informe seu nome completo.',
    ],
    [
      'nome com mais de 80 caracteres',
      { name: 'a'.repeat(81), email: 'maria@example.com', password: 'Password123' },
      'name',
      'O nome deve ter no máximo 80 caracteres.',
    ],
    [
      'e-mail vazio',
      { name: 'Maria Silva', email: '   ', password: 'Password123' },
      'email',
      'Campo obrigatório.',
    ],
    [
      'e-mail inválido',
      { name: 'Maria Silva', email: 'nao-e-email', password: 'Password123' },
      'email',
      'Informe um e-mail válido.',
    ],
    [
      'e-mail acima de 254 caracteres',
      { name: 'Maria Silva', email: `${'a'.repeat(245)}@example.com`, password: 'Password123' },
      'email',
      'Informe um e-mail válido.',
    ],
    [
      'senha vazia',
      { name: 'Maria Silva', email: 'maria@example.com', password: '' },
      'password',
      'Campo obrigatório.',
    ],
    [
      'senha com menos de 8 caracteres',
      { name: 'Maria Silva', email: 'maria@example.com', password: '1234567' },
      'password',
      'A senha deve ter no mínimo 8 caracteres.',
    ],
    [
      'senha com mais de 72 caracteres ASCII',
      { name: 'Maria Silva', email: 'maria@example.com', password: 'a'.repeat(73) },
      'password',
      'A senha é longa demais.',
    ],
    [
      'senha com menos de 72 caracteres mas mais de 72 bytes UTF-8 (acentuados)',
      { name: 'Maria Silva', email: 'maria@example.com', password: 'é'.repeat(37) },
      'password',
      'A senha é longa demais.',
    ],
    [
      'senha com emojis ultrapassando 72 bytes UTF-8',
      { name: 'Maria Silva', email: 'maria@example.com', password: '🔐'.repeat(19) },
      'password',
      'A senha é longa demais.',
    ],
  ])('recusa cadastro com %s retornando VALIDATION e fields', (_label, input, field, message) => {
    const error = captureAppError(() => parseOrThrowValidation(registerInputSchema, input));

    expect(error.code).toBe(ERROR_CODES.VALIDATION);
    expect(error.fields).toEqual([{ field, message }]);
  });

  it('aceita senha exatamente no limite de 72 bytes UTF-8', () => {
    const parsed = parseOrThrowValidation(registerInputSchema, {
      name: 'Maria Silva',
      email: 'maria@example.com',
      password: 'é'.repeat(36),
    });

    expect(Buffer.byteLength(parsed.password, 'utf8')).toBe(72);
  });

  it('normaliza e-mail e valida campos obrigatórios no login', () => {
    const parsed = parseOrThrowValidation(loginInputSchema, {
      email: '  USER@Example.COM ',
      password: '  minha-senha  ',
    });

    expect(parsed).toEqual({
      email: 'user@example.com',
      password: '  minha-senha  ',
    });

    const error = captureAppError(() =>
      parseOrThrowValidation(loginInputSchema, {
        email: 'invalido',
        password: '',
      }),
    );

    expect(error.code).toBe(ERROR_CODES.VALIDATION);
    expect(error.fields).toEqual([
      { field: 'email', message: 'Informe um e-mail válido.' },
      { field: 'password', message: 'Campo obrigatório.' },
    ]);
  });

  it('normaliza nome removendo espaços nas pontas em updateProfileInputSchema', () => {
    const parsed = parseOrThrowValidation(updateProfileInputSchema, {
      name: '  João Pedro  ',
    });

    expect(parsed).toEqual({ name: 'João Pedro' });
  });

  it.each([
    ['exatamente 2 caracteres', 'Al'],
    ['exatamente 80 caracteres', 'a'.repeat(80)],
  ])('aceita nome em updateProfile com %s', (_label, name) => {
    const parsed = parseOrThrowValidation(updateProfileInputSchema, { name });

    expect(parsed).toEqual({ name });
  });

  it.each([
    ['nome vazio', { name: '   ' }, 'Campo obrigatório.'],
    ['nome com menos de 2 caracteres', { name: ' A ' }, 'Informe seu nome completo.'],
    [
      'nome com mais de 80 caracteres',
      { name: 'a'.repeat(81) },
      'O nome deve ter no máximo 80 caracteres.',
    ],
  ])('recusa updateProfile com %s retornando VALIDATION e fields', (_label, input, message) => {
    const error = captureAppError(() => parseOrThrowValidation(updateProfileInputSchema, input));

    expect(error.code).toBe(ERROR_CODES.VALIDATION);
    expect(error.fields).toEqual([{ field: 'name', message }]);
  });
});
