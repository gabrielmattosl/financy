import { describe, expect, it } from 'vitest';

import { formatDeleteCategoryMessage } from './delete-category-message';

describe('formatDeleteCategoryMessage', () => {
  it.each<[string, number, string]>([
    ['Alimentação', 0, 'A categoria "Alimentação" será removida.'],
    [
      'Alimentação',
      1,
      'A categoria "Alimentação" será removida. A 1 transação dela ficará sem categoria e não será apagada, então o saldo não muda. Para recategorizá-la, edite-a.',
    ],
    [
      'Alimentação',
      5,
      'A categoria "Alimentação" será removida. As 5 transações dela ficarão sem categoria e não serão apagadas, então o saldo não muda. Para recategorizá-las, edite uma a uma.',
    ],
  ])('monta a mensagem de confirmação para "%s" com %i transações', (title, count, expected) => {
    expect(formatDeleteCategoryMessage(title, count)).toBe(expected);
  });
});
