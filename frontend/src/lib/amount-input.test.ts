import { describe, expect, it } from 'vitest';

import { formatAmountInput, parseAmountInput } from './amount-input';

describe('parseAmountInput', () => {
  it.each<[string, string, number]>([
    ['digitar 1', '1', 1],
    ['digitar 12', '12', 12],
    ['digitar 123', '123', 123],
    ['digitar 1 sobre 0,00', '0,001', 1],
    ['digitar 2 sobre 0,01', '0,012', 12],
    ['digitar 3 sobre 0,12', '0,123', 123],
    ['colar "R$ 50,00"', 'R$ 50,00', 5000],
    ['colar "abc"', 'abc', 0],
    ['apagar tudo', '', 0],
    ['valor no teto (20.000.000,00)', '20.000.000,00', 2_000_000_000],
    ['digitar 1 além do teto mantém 20.000.000,00', '20.000.000,001', 2_000_000_000],
    ['colar valor acima do teto ignora dígitos excedentes', '99.999.999,99', 999_999_999],
  ])('%s ("%s" → %i centavos)', (_label, input, expected) => {
    expect(parseAmountInput(input)).toBe(expected);
  });
});

describe('formatAmountInput', () => {
  it.each<[number, string]>([
    [0, '0,00'],
    [1, '0,01'],
    [12, '0,12'],
    [123, '1,23'],
    [5000, '50,00'],
    [123456, '1.234,56'],
    [2_000_000_000, '20.000.000,00'],
  ])('formata %i centavos como "%s"', (cents, expected) => {
    expect(formatAmountInput(cents)).toBe(expected);
  });
});
