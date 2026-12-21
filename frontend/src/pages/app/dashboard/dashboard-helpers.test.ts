import { describe, expect, it } from 'vitest';

import { getDashboardCategoriesEmptyMessage } from './dashboard-helpers';

describe('getDashboardCategoriesEmptyMessage', () => {
  it.each<[number, string]>([
    [0, 'Nenhuma categoria ainda.'],
    [1, 'Nenhuma categoria com transações ainda.'],
    [5, 'Nenhuma categoria com transações ainda.'],
  ])('retorna a mensagem correta quando totalCategories = %i', (totalCategories, expected) => {
    expect(getDashboardCategoriesEmptyMessage(totalCategories)).toBe(expected);
  });
});
