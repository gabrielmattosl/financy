import { describe, expect, it } from 'vitest';

import {
  DESCRIPTION_BORDER_MESSAGE,
  DESCRIPTION_CHAR_MESSAGE,
  FIELD_REQUIRED_MESSAGE,
  PUNCTUATION_SEQUENCE_MESSAGE,
} from './text-validation';
import {
  AMOUNT_MAX_MESSAGE,
  AMOUNT_MIN_MESSAGE,
  CATEGORY_REQUIRED_MESSAGE,
  TRANSACTION_DESCRIPTION_LONG_MESSAGE,
  transactionFormSchema,
} from './transaction-validation';

const VALID_INPUT = {
  type: 'EXPENSE' as const,
  description: 'Almoço no restaurante (centro)',
  date: '2026-12-16',
  amountCents: 4590,
  categoryId: 'cat-1',
};

describe('transactionFormSchema', () => {
  it('aceita entrada válida e normaliza espaços e NFC na descrição', () => {
    const result = transactionFormSchema.safeParse({
      ...VALID_INPUT,
      type: 'INCOME',
      description: '  Sala\u0301rio   de   dezembro  ',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        type: 'INCOME',
        description: 'Salário de dezembro',
        date: '2026-12-16',
        amountCents: 4590,
        categoryId: 'cat-1',
      });
    }
  });

  it.each<[string, string, string]>([
    ['vazia', '', FIELD_REQUIRED_MESSAGE],
    ['somente espaços', '   ', FIELD_REQUIRED_MESSAGE],
    ['borda inicial inválida', '-Almoço', DESCRIPTION_BORDER_MESSAGE],
    ['borda final inválida', 'Almoço.', DESCRIPTION_BORDER_MESSAGE],
    ['caractere não permitido', 'Pix 100% ok', DESCRIPTION_CHAR_MESSAGE],
    ['pontuação repetida', 'Almoço..hoje', PUNCTUATION_SEQUENCE_MESSAGE],
    ['espaço antes de vírgula', 'Almoço , jantar', PUNCTUATION_SEQUENCE_MESSAGE],
    ['101 caracteres', 'a'.repeat(101), TRANSACTION_DESCRIPTION_LONG_MESSAGE],
  ])('rejeita descrição %s e aceita o caso de controle válido', (_label, description, message) => {
    expect(transactionFormSchema.safeParse(VALID_INPUT).success).toBe(true);

    const result = transactionFormSchema.safeParse({
      ...VALID_INPUT,
      description,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(message);
    }
  });

  it.each<[string, number, string]>([
    ['zero', 0, AMOUNT_MIN_MESSAGE],
    ['negativo', -100, AMOUNT_MIN_MESSAGE],
    ['acima do teto', 2_000_000_001, AMOUNT_MAX_MESSAGE],
  ])('rejeita valor %s e aceita o caso de controle válido', (_label, amountCents, message) => {
    expect(transactionFormSchema.safeParse(VALID_INPUT).success).toBe(true);

    const result = transactionFormSchema.safeParse({
      ...VALID_INPUT,
      amountCents,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(message);
    }
  });

  it.each<[string, string]>([
    ['vazia', ''],
    ['formato inválido', '16/12/2026'],
    ['dia inexistente', '2026-02-30'],
    ['anterior a 2000-01-01', '1999-12-31'],
    ['posterior a 2100-12-31', '2101-01-01'],
  ])('rejeita data %s e aceita o caso de controle válido', (_label, date) => {
    expect(transactionFormSchema.safeParse(VALID_INPUT).success).toBe(true);

    const result = transactionFormSchema.safeParse({
      ...VALID_INPUT,
      date,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Informe uma data válida.');
    }
  });

  it.each<[string, string]>([
    ['vazia', ''],
    ['somente espaços', '   '],
  ])(
    'rejeita categoria %s com "Escolha uma categoria." e aceita controle válido',
    (_label, categoryId) => {
      expect(transactionFormSchema.safeParse(VALID_INPUT).success).toBe(true);

      const result = transactionFormSchema.safeParse({
        ...VALID_INPUT,
        categoryId,
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe(CATEGORY_REQUIRED_MESSAGE);
      }
    },
  );

  it('rejeita tipo fora da lista e aceita o caso de controle válido', () => {
    expect(transactionFormSchema.safeParse(VALID_INPUT).success).toBe(true);

    const result = transactionFormSchema.safeParse({
      ...VALID_INPUT,
      type: 'TRANSFER',
    });

    expect(result.success).toBe(false);
  });
});
