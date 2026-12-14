import { describe, expect, it } from 'vitest';
import {
  transactionInputSchema,
  TransactionType,
} from '../../src/modules/transaction/transaction.schemas';

const VALID_BASE_INPUT = {
  description: 'Almoço no restaurante',
  amountCents: 4590,
  type: TransactionType.EXPENSE,
  date: '2026-12-14',
  categoryId: 'cat-1',
};

const DESCRIPTION_BORDER_MESSAGE =
  'A descrição deve começar com letra ou número e terminar com letra, número ou parêntese.';
const DESCRIPTION_CHAR_MESSAGE = 'Use apenas letras, números, espaços e os sinais . , - ( ) /';
const DESCRIPTION_LONG_MESSAGE = 'A descrição deve ter no máximo 100 caracteres.';
const PUNCTUATION_SEQUENCE_MESSAGE =
  'Revise a pontuação: sem sinais repetidos nem espaço antes de ponto ou vírgula.';
const AMOUNT_MIN_MESSAGE = 'Informe um valor maior que zero.';
const AMOUNT_MAX_MESSAGE = 'O valor deve ser no máximo R$ 20.000.000,00.';
const INVALID_DATE_MESSAGE = 'Informe uma data válida.';

describe('Validação de transações (transaction.schemas)', () => {
  describe('descrição', () => {
    it.each([
      ['vazia', ''],
      ['apenas espaços', '   '],
    ])('rejeita descrição %s com "Campo obrigatório."', (_label, description) => {
      const ok = transactionInputSchema.safeParse(VALID_BASE_INPUT);
      expect(ok.success).toBe(true);

      const result = transactionInputSchema.safeParse({ ...VALID_BASE_INPUT, description });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe('Campo obrigatório.');
      }
    });

    it.each(['   .', '.   ', 'Almoço .', '- Uber'])(
      'rejeita descrição %j por violar regra de borda',
      (description) => {
        const ok = transactionInputSchema.safeParse(VALID_BASE_INPUT);
        expect(ok.success).toBe(true);

        const result = transactionInputSchema.safeParse({ ...VALID_BASE_INPUT, description });
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0]?.message).toBe(DESCRIPTION_BORDER_MESSAGE);
        }
      },
    );

    it.each(['a,,b', 'Almoço..hoje', 'Uber -- centro', 'Mercado ( mês)', 'Mercado , casa'])(
      'rejeita descrição %j por sequência de sinais inválida',
      (description) => {
        const ok = transactionInputSchema.safeParse(VALID_BASE_INPUT);
        expect(ok.success).toBe(true);

        const result = transactionInputSchema.safeParse({ ...VALID_BASE_INPUT, description });
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0]?.message).toBe(PUNCTUATION_SEQUENCE_MESSAGE);
        }
      },
    );

    it.each(['Café @padaria', 'Compra #12', 'Pix 100% ok'])(
      'rejeita descrição %j por caractere não permitido',
      (description) => {
        const ok = transactionInputSchema.safeParse(VALID_BASE_INPUT);
        expect(ok.success).toBe(true);

        const result = transactionInputSchema.safeParse({ ...VALID_BASE_INPUT, description });
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0]?.message).toBe(DESCRIPTION_CHAR_MESSAGE);
        }
      },
    );

    it('rejeita descrição com 101 caracteres após normalização e aceita com 100', () => {
      const ok = transactionInputSchema.safeParse({
        ...VALID_BASE_INPUT,
        description: `  ${'a'.repeat(100)}  `,
      });
      expect(ok.success).toBe(true);

      const tooLong = transactionInputSchema.safeParse({
        ...VALID_BASE_INPUT,
        description: 'a'.repeat(101),
      });
      expect(tooLong.success).toBe(false);
      if (!tooLong.success) {
        expect(tooLong.error.issues[0]?.message).toBe(DESCRIPTION_LONG_MESSAGE);
      }
    });

    it.each(['Almoço no restaurante', 'Uber - centro', 'Mercado (mês)', 'Compra 2/3, casa'])(
      'aceita descrição válida %j e normaliza espaços e NFC',
      (description) => {
        const decomposed = `  ${description.normalize('NFD').replace(/ /g, '   ')}  `;
        const result = transactionInputSchema.safeParse({
          ...VALID_BASE_INPUT,
          description: decomposed,
        });
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.description).toBe(description.normalize('NFC'));
        }
      },
    );
  });

  describe('valor (amountCents)', () => {
    it.each([1, 4590, 2_000_000_000])('aceita valor inteiro dentro dos limites: %i', (amount) => {
      const result = transactionInputSchema.safeParse({
        ...VALID_BASE_INPUT,
        amountCents: amount,
      });
      expect(result.success).toBe(true);
    });

    it.each([0, -1, -500])('rejeita valor <= 0 (%i) com mensagem padrão', (amount) => {
      const ok = transactionInputSchema.safeParse(VALID_BASE_INPUT);
      expect(ok.success).toBe(true);

      const result = transactionInputSchema.safeParse({
        ...VALID_BASE_INPUT,
        amountCents: amount,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe(AMOUNT_MIN_MESSAGE);
      }
    });

    it('rejeita valor acima do teto (2.000.000.001) com mensagem específica', () => {
      const ok = transactionInputSchema.safeParse({
        ...VALID_BASE_INPUT,
        amountCents: 2_000_000_000,
      });
      expect(ok.success).toBe(true);

      const result = transactionInputSchema.safeParse({
        ...VALID_BASE_INPUT,
        amountCents: 2_000_000_001,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe(AMOUNT_MAX_MESSAGE);
      }
    });

    it('rejeita valor decimal (10.5)', () => {
      const ok = transactionInputSchema.safeParse(VALID_BASE_INPUT);
      expect(ok.success).toBe(true);

      const result = transactionInputSchema.safeParse({
        ...VALID_BASE_INPUT,
        amountCents: 10.5,
      });
      expect(result.success).toBe(false);
    });
  });

  describe('data (date)', () => {
    it.each(['2000-01-01', '2026-01-01', '2026-12-31', '2035-06-15', '2100-12-31'])(
      'aceita data civil válida %s',
      (date) => {
        const result = transactionInputSchema.safeParse({ ...VALID_BASE_INPUT, date });
        expect(result.success).toBe(true);
      },
    );

    it.each(['2026-02-30', '2026-2-1', '2026-13-01', '1999-12-31', '2101-01-01', ''])(
      'rejeita data inválida %j com "Informe uma data válida."',
      (date) => {
        const ok = transactionInputSchema.safeParse(VALID_BASE_INPUT);
        expect(ok.success).toBe(true);

        const result = transactionInputSchema.safeParse({ ...VALID_BASE_INPUT, date });
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0]?.message).toBe(INVALID_DATE_MESSAGE);
        }
      },
    );
  });

  describe('tipo e categoria', () => {
    it('aceita INCOME e EXPENSE e rejeita tipo inválido', () => {
      expect(
        transactionInputSchema.safeParse({ ...VALID_BASE_INPUT, type: TransactionType.INCOME })
          .success,
      ).toBe(true);
      expect(
        transactionInputSchema.safeParse({ ...VALID_BASE_INPUT, type: TransactionType.EXPENSE })
          .success,
      ).toBe(true);
      expect(
        transactionInputSchema.safeParse({ ...VALID_BASE_INPUT, type: 'TRANSFER' }).success,
      ).toBe(false);
    });

    it.each(['', '   '])('rejeita categoryId vazio (%j) com "Campo obrigatório."', (categoryId) => {
      const ok = transactionInputSchema.safeParse(VALID_BASE_INPUT);
      expect(ok.success).toBe(true);

      const result = transactionInputSchema.safeParse({ ...VALID_BASE_INPUT, categoryId });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe('Campo obrigatório.');
      }
    });
  });
});
