import { describe, expect, it } from 'vitest';

import { categoryFormSchema } from './category-validation';

const VALID_BASE_INPUT = {
  title: 'Alimentação',
  description: 'Gastos com mercado',
  icon: 'BRIEFCASE_BUSINESS',
  color: 'BLUE',
} as const;

const TITLE_BORDER_MESSAGE = 'O título deve começar e terminar com letra ou número.';
const TITLE_CHAR_MESSAGE = 'Use apenas letras, números, espaços, pontos e hífens.';
const TITLE_LONG_MESSAGE = 'O título deve ter no máximo 40 caracteres.';
const DESCRIPTION_BORDER_MESSAGE =
  'A descrição deve começar com letra ou número e terminar com letra, número ou parêntese.';
const DESCRIPTION_CHAR_MESSAGE = 'Use apenas letras, números, espaços e os sinais . , - ( ) /';
const DESCRIPTION_LONG_MESSAGE = 'A descrição deve ter no máximo 120 caracteres.';
const PUNCTUATION_SEQUENCE_MESSAGE =
  'Revise a pontuação: sem sinais repetidos nem espaço antes de ponto ou vírgula.';
const FIELD_REQUIRED_MESSAGE = 'Campo obrigatório.';

function getFirstIssueMessage(result: ReturnType<typeof categoryFormSchema.safeParse>): string {
  if (result.success) {
    return '';
  }

  return result.error.issues[0]?.message ?? '';
}

describe('categoryFormSchema — título', () => {
  it('normaliza espaços nas pontas e repetidos no título', () => {
    const result = categoryFormSchema.safeParse({
      ...VALID_BASE_INPUT,
      title: '   Comida   boa  ',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe('Comida boa');
    }
  });

  it('normaliza título em NFD para NFC', () => {
    const nfdTitle = 'Água'.normalize('NFD');
    const result = categoryFormSchema.safeParse({
      ...VALID_BASE_INPUT,
      title: nfdTitle,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe('Água'.normalize('NFC'));
    }
  });

  it.each(['Comida - boa', 'Sr. Silva', '2026 metas', 'Água', 'x'.repeat(40)])(
    'aceita título válido "%s" sem alteração',
    (title) => {
      const result = categoryFormSchema.safeParse({
        ...VALID_BASE_INPUT,
        title,
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.title).toBe(title);
      }
    },
  );

  it.each<[string, string]>([
    ['', FIELD_REQUIRED_MESSAGE],
    ['   ', FIELD_REQUIRED_MESSAGE],
    ['.Comida', TITLE_BORDER_MESSAGE],
    ['Comida.', TITLE_BORDER_MESSAGE],
    ['Comida!', TITLE_BORDER_MESSAGE],
    ['Comida..boa', PUNCTUATION_SEQUENCE_MESSAGE],
    ['a , b', TITLE_CHAR_MESSAGE],
    ['x'.repeat(41), TITLE_LONG_MESSAGE],
  ])(
    'recusa título inválido "%s" com mensagem esperada (com controle válido)',
    (title, expected) => {
      const control = categoryFormSchema.safeParse(VALID_BASE_INPUT);
      expect(control.success).toBe(true);

      const result = categoryFormSchema.safeParse({
        ...VALID_BASE_INPUT,
        title,
      });

      expect(result.success).toBe(false);
      expect(getFirstIssueMessage(result)).toBe(expected);
    },
  );
});

describe('categoryFormSchema — descrição', () => {
  it.each(['Gastos (fixos)', 'y'.repeat(120)])(
    'aceita descrição válida "%s" sem alteração',
    (description) => {
      const result = categoryFormSchema.safeParse({
        ...VALID_BASE_INPUT,
        description,
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.description).toBe(description);
      }
    },
  );

  it.each<[string | null | undefined]>([['   '], [''], [null], [undefined]])(
    'converte descrição vazia ou ausente (%s) em null',
    (description) => {
      const result = categoryFormSchema.safeParse({
        ...VALID_BASE_INPUT,
        description,
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.description).toBeNull();
      }
    },
  );

  it.each<[string, string]>([
    ['Gastos ( fixos)', PUNCTUATION_SEQUENCE_MESSAGE],
    ['.Gastos fixos', DESCRIPTION_BORDER_MESSAGE],
    ['Gastos 100% ok', DESCRIPTION_CHAR_MESSAGE],
    ['y'.repeat(121), DESCRIPTION_LONG_MESSAGE],
  ])(
    'recusa descrição inválida "%s" com mensagem esperada (com controle válido)',
    (description, expected) => {
      const control = categoryFormSchema.safeParse({
        ...VALID_BASE_INPUT,
        description: 'Gastos (fixos)',
      });
      expect(control.success).toBe(true);

      const result = categoryFormSchema.safeParse({
        ...VALID_BASE_INPUT,
        description,
      });

      expect(result.success).toBe(false);
      expect(getFirstIssueMessage(result)).toBe(expected);
    },
  );
});

describe('categoryFormSchema — ícone e cor', () => {
  it('recusa ícone fora da lista de 16 (com controle válido)', () => {
    const control = categoryFormSchema.safeParse(VALID_BASE_INPUT);
    expect(control.success).toBe(true);

    const result = categoryFormSchema.safeParse({
      ...VALID_BASE_INPUT,
      icon: 'INVALID_ICON',
    });

    expect(result.success).toBe(false);
  });

  it('recusa cor fora da lista de 7 (com controle válido)', () => {
    const control = categoryFormSchema.safeParse(VALID_BASE_INPUT);
    expect(control.success).toBe(true);

    const result = categoryFormSchema.safeParse({
      ...VALID_BASE_INPUT,
      color: 'BLACK',
    });

    expect(result.success).toBe(false);
  });
});
