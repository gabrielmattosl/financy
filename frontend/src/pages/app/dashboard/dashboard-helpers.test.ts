import { describe, expect, it } from 'vitest';

import {
  type BalanceTone,
  getBalanceTone,
  getDashboardCategoriesEmptyMessage,
} from './dashboard-helpers';

describe('getBalanceTone', () => {
  it.each<[number, BalanceTone]>([
    [1, 'positive'],
    [150000, 'positive'],
    [0, 'neutral'],
    [-1, 'negative'],
    [-25000, 'negative'],
  ])('retorna o tom "%s" para %i centavos', (cents, expected) => {
    expect(getBalanceTone(cents)).toBe(expected);
  });
});

describe('getDashboardCategoriesEmptyMessage', () => {
  it.each<[number, string]>([
    [0, 'Nenhuma categoria ainda.'],
    [1, 'Nenhuma categoria com transações ainda.'],
    [5, 'Nenhuma categoria com transações ainda.'],
  ])('retorna a mensagem correta quando totalCategories = %i', (totalCategories, expected) => {
    expect(getDashboardCategoriesEmptyMessage(totalCategories)).toBe(expected);
  });
});
