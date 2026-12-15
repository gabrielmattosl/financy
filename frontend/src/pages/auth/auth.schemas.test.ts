import { describe, expect, it } from 'vitest';

import { signInSchema, signUpSchema } from '@/pages/auth/auth.schemas';

const VALID_SIGN_UP = {
  name: 'Ana Silva',
  email: 'ana@exemplo.com',
  password: 'Password123',
};

const VALID_SIGN_IN = {
  email: 'ana@exemplo.com',
  password: 'Password123',
  remember: false,
};

function makeLongEmail(totalLength: number): string {
  const domain = '@exemplo.com';
  return `${'a'.repeat(totalLength - domain.length)}${domain}`;
}

describe('signUpSchema — validação de cadastro (FSD 6.1 e 6.2)', () => {
  it('aceita dados válidos e remove espaços nas pontas de nome e e-mail (minúsculo)', () => {
    const result = signUpSchema.safeParse({
      name: '  Ana  ',
      email: '  ANA@Exemplo.COM  ',
      password: '  123456  ',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe('Ana');
      expect(result.data.email).toBe('ana@exemplo.com');
      // Senha nunca é recortada nem alterada
      expect(result.data.password).toBe('  123456  ');
    }
  });

  it.each<[string, string, string]>([
    ['vazio', '', 'Campo obrigatório.'],
    ['apenas espaços', '   ', 'Campo obrigatório.'],
    ['curto após trim (" A ")', ' A ', 'Informe seu nome completo.'],
    ['81 caracteres', 'a'.repeat(81), 'O nome deve ter no máximo 80 caracteres.'],
  ])('recusa nome inválido (%s) com a mensagem do FSD 6.2', (_label, name, expectedMessage) => {
    const invalid = signUpSchema.safeParse({ ...VALID_SIGN_UP, name });
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.error.issues[0]?.message).toBe(expectedMessage);
    }

    // Caso de controle: nome válido ("Ana" / 80 caracteres) passa
    const control = signUpSchema.safeParse({ ...VALID_SIGN_UP, name: 'Ana' });
    expect(control.success).toBe(true);
  });

  it('aceita nome no limite de 80 caracteres', () => {
    const result = signUpSchema.safeParse({ ...VALID_SIGN_UP, name: 'a'.repeat(80) });
    expect(result.success).toBe(true);
  });

  it.each<[string, string, string]>([
    ['vazio', '', 'Campo obrigatório.'],
    ['formato inválido', 'nao-e-email', 'Informe um e-mail válido.'],
    ['255 caracteres', makeLongEmail(255), 'Informe um e-mail válido.'],
  ])('recusa e-mail inválido (%s) com a mensagem do FSD 6.2', (_label, email, expectedMessage) => {
    const invalid = signUpSchema.safeParse({ ...VALID_SIGN_UP, email });
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.error.issues[0]?.message).toBe(expectedMessage);
    }

    // Caso de controle: e-mail válido passa
    const control = signUpSchema.safeParse(VALID_SIGN_UP);
    expect(control.success).toBe(true);
  });

  it.each<[string, string, string]>([
    ['vazia', '', 'Campo obrigatório.'],
    ['7 caracteres', '1234567', 'A senha deve ter no mínimo 8 caracteres.'],
    ['73 caracteres ASCII', 'a'.repeat(73), 'A senha é longa demais.'],
    ['37 × "ç" (74 bytes UTF-8)', 'ç'.repeat(37), 'A senha é longa demais.'],
  ])(
    'recusa senha inválida (%s) com a mensagem do FSD 6.2',
    (_label, password, expectedMessage) => {
      const invalid = signUpSchema.safeParse({ ...VALID_SIGN_UP, password });
      expect(invalid.success).toBe(false);
      if (!invalid.success) {
        expect(invalid.error.issues[0]?.message).toBe(expectedMessage);
      }

      // Caso de controle: senha válida passa
      const control = signUpSchema.safeParse(VALID_SIGN_UP);
      expect(control.success).toBe(true);
    },
  );

  it.each<[string, string]>([
    ['8 caracteres', '12345678'],
    ['72 caracteres ASCII', 'a'.repeat(72)],
    ['36 × "ç" (72 bytes UTF-8)', 'ç'.repeat(36)],
  ])('aceita senha válida no limite (%s)', (_label, password) => {
    const result = signUpSchema.safeParse({ ...VALID_SIGN_UP, password });
    expect(result.success).toBe(true);
  });
});

describe('signInSchema — validação de login (FSD 6.1 e 6.2)', () => {
  it('aceita credenciais válidas e preserva remember', () => {
    const result = signInSchema.safeParse({ ...VALID_SIGN_IN, remember: true });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.remember).toBe(true);
    }
  });

  it.each<[string, Partial<typeof VALID_SIGN_IN>, string]>([
    ['e-mail vazio', { email: '' }, 'Campo obrigatório.'],
    ['e-mail inválido', { email: 'invalido' }, 'Informe um e-mail válido.'],
    ['senha vazia', { password: '' }, 'Campo obrigatório.'],
    ['senha > 72 bytes', { password: 'ç'.repeat(37) }, 'A senha é longa demais.'],
  ])('recusa entrada inválida (%s)', (_label, override, expectedMessage) => {
    const invalid = signInSchema.safeParse({ ...VALID_SIGN_IN, ...override });
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.error.issues[0]?.message).toBe(expectedMessage);
    }

    // Caso de controle
    const control = signInSchema.safeParse(VALID_SIGN_IN);
    expect(control.success).toBe(true);
  });
});
