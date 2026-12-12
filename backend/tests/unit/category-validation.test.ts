import { describe, expect, it } from 'vitest';
import {
  buildTitleKey,
  categoryInputSchema,
  normalizeText,
} from '../../src/modules/category/category.schemas';
import { CategoryColor, CategoryIcon } from '../../src/modules/category/category.types';

const VALID_BASE_INPUT = {
  title: 'Alimentação',
  description: 'Gastos com mercado',
  icon: CategoryIcon.UTENSILS,
  color: CategoryColor.ORANGE,
};

const TITLE_BORDER_MESSAGE = 'O título deve começar e terminar com letra ou número.';
const TITLE_CHAR_MESSAGE = 'Use apenas letras, números, espaços, pontos e hífens.';
const TITLE_LONG_MESSAGE = 'O título deve ter no máximo 40 caracteres.';
const DESCRIPTION_BORDER_MESSAGE =
  'A descrição deve começar com letra ou número e terminar com letra, número ou parêntese.';
const DESCRIPTION_CHAR_MESSAGE = 'Use apenas letras, números, espaços e os sinais . , - ( ) /';
const DESCRIPTION_LONG_MESSAGE = 'A descrição deve ter no máximo 120 caracteres.';
const PUNCTUATION_SEQUENCE_MESSAGE =
  'Revise a pontuação: sem sinais repetidos nem espaço antes de ponto ou vírgula.';

describe('Validação de categorias (category.schemas)', () => {
  describe('título', () => {
    it.each([
      ['vazio', ''],
      ['apenas espaços', '   '],
    ])('rejeita título %s com "Campo obrigatório."', (_label, title) => {
      const result = categoryInputSchema.safeParse({ ...VALID_BASE_INPUT, title });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe('Campo obrigatório.');
      }
    });

    it.each(['   .', '.   ', 'Comida .'])(
      'rejeita título %j por violar regra de borda',
      (title) => {
        const result = categoryInputSchema.safeParse({ ...VALID_BASE_INPUT, title });
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0]?.message).toBe(TITLE_BORDER_MESSAGE);
        }
      },
    );

    it.each(['Comida..boa', 'Comida--boa', 'Comida .boa'])(
      'rejeita título %j por sequência de sinais inválida',
      (title) => {
        const result = categoryInputSchema.safeParse({ ...VALID_BASE_INPUT, title });
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0]?.message).toBe(PUNCTUATION_SEQUENCE_MESSAGE);
        }
      },
    );

    it.each(['Água/Luz', 'Gastos, casa'])(
      'rejeita título %j por caractere não permitido',
      (title) => {
        const result = categoryInputSchema.safeParse({ ...VALID_BASE_INPUT, title });
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0]?.message).toBe(TITLE_CHAR_MESSAGE);
        }
      },
    );

    it('rejeita título com 41 caracteres após normalização e aceita com 40', () => {
      const ok = categoryInputSchema.safeParse({
        ...VALID_BASE_INPUT,
        title: `  ${'a'.repeat(40)}  `,
      });
      expect(ok.success).toBe(true);

      const tooLong = categoryInputSchema.safeParse({
        ...VALID_BASE_INPUT,
        title: 'a'.repeat(41),
      });
      expect(tooLong.success).toBe(false);
      if (!tooLong.success) {
        expect(tooLong.error.issues[0]?.message).toBe(TITLE_LONG_MESSAGE);
      }
    });

    it.each([
      ['   a', 'a'],
      ['Comida ', 'Comida'],
      ['Comida  boa', 'Comida boa'],
      ['Comida-boa', 'Comida-boa'],
      ['Comida - boa', 'Comida - boa'],
      ['Sr. Silva', 'Sr. Silva'],
      ['99 Táxi', '99 Táxi'],
      ['José', 'José'],
      ['Cafe\u0301', 'Café'],
    ])('aceita e normaliza título %j para %j', (inputTitle, expectedTitle) => {
      const result = categoryInputSchema.safeParse({ ...VALID_BASE_INPUT, title: inputTitle });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.title).toBe(expectedTitle);
        expect(result.data.title).toBe(expectedTitle.normalize('NFC'));
      }
    });
  });

  describe('descrição', () => {
    it.each([undefined, null, '', '   '])(
      'converte descrição ausente ou vazia (%j) para null',
      (description) => {
        const result = categoryInputSchema.safeParse({ ...VALID_BASE_INPUT, description });
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.description).toBeNull();
        }
      },
    );

    it.each(['Água, luz e gás', 'Gastos (casa)', 'Água/Luz'])(
      'aceita descrição válida %j',
      (description) => {
        const result = categoryInputSchema.safeParse({ ...VALID_BASE_INPUT, description });
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.description).toBe(description);
        }
      },
    );

    it.each(['etc.', 'Mercado ,', '(casa) x'])(
      'rejeita descrição %j por violar regra de borda',
      (description) => {
        const result = categoryInputSchema.safeParse({ ...VALID_BASE_INPUT, description });
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0]?.message).toBe(DESCRIPTION_BORDER_MESSAGE);
        }
      },
    );

    it.each(['Gastos ( casa)', 'Gastos (casa )', 'a,,b', 'Sr.,x'])(
      'rejeita descrição %j por sequência de sinais inválida',
      (description) => {
        const result = categoryInputSchema.safeParse({ ...VALID_BASE_INPUT, description });
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0]?.message).toBe(PUNCTUATION_SEQUENCE_MESSAGE);
        }
      },
    );

    it.each(['Gastos #casa', 'Nota @1'])(
      'rejeita descrição %j por caractere não permitido',
      (description) => {
        const result = categoryInputSchema.safeParse({ ...VALID_BASE_INPUT, description });
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0]?.message).toBe(DESCRIPTION_CHAR_MESSAGE);
        }
      },
    );

    it('rejeita descrição com 121 caracteres após normalização e aceita com 120', () => {
      const ok = categoryInputSchema.safeParse({
        ...VALID_BASE_INPUT,
        description: `  ${'a'.repeat(120)}  `,
      });
      expect(ok.success).toBe(true);

      const tooLong = categoryInputSchema.safeParse({
        ...VALID_BASE_INPUT,
        description: 'a'.repeat(121),
      });
      expect(tooLong.success).toBe(false);
      if (!tooLong.success) {
        expect(tooLong.error.issues[0]?.message).toBe(DESCRIPTION_LONG_MESSAGE);
      }
    });
  });

  describe('normalização e titleKey', () => {
    it.each([
      ['  ÁGUA  ', 'agua'],
      ['Agua', 'agua'],
      ['Água', 'agua'],
      ['Cafe\u0301', 'cafe'],
      ['Café', 'cafe'],
    ])('gera titleKey %j -> %j sem caixa e sem acentos', (input, expectedKey) => {
      expect(buildTitleKey(input)).toBe(expectedKey);
    });

    it('normaliza NFC, remove espaços nas pontas e colapsa espaços internos', () => {
      expect(normalizeText('  Cafe\u0301   com   leite  ')).toBe('Café com leite');
    });
  });

  describe('ícone e cor', () => {
    it('rejeita ícone fora da lista permitida', () => {
      const result = categoryInputSchema.safeParse({
        ...VALID_BASE_INPUT,
        icon: 'ICON_INVALIDO',
      });
      expect(result.success).toBe(false);
    });

    it('rejeita cor fora da lista permitida', () => {
      const result = categoryInputSchema.safeParse({
        ...VALID_BASE_INPUT,
        color: 'BLACK',
      });
      expect(result.success).toBe(false);
    });
  });
});
