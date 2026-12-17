import { describe, expect, it } from 'vitest';

import { isValidCivilDate, todayCivilDate } from './dates';

describe('todayCivilDate', () => {
  it.each<[Date, string]>([
    [new Date(2026, 11, 16, 23, 30), '2026-12-16'],
    [new Date(2026, 0, 1, 0, 5), '2026-01-01'],
    [new Date(2026, 4, 9, 12, 0), '2026-05-09'],
  ])('retorna a data local no formato YYYY-MM-DD (%s → %s)', (now, expected) => {
    expect(todayCivilDate(now)).toBe(expected);
  });
});

describe('isValidCivilDate', () => {
  it.each<[string, boolean]>([
    ['2026-12-16', true],
    ['2000-01-01', true],
    ['2100-12-31', true],
    ['2000-02-29', true],
    ['2026-02-29', false],
    ['1999-12-31', false],
    ['2101-01-01', false],
    ['16/12/2026', false],
    ['', false],
  ])('valida "%s" como %s', (value, expected) => {
    expect(isValidCivilDate(value)).toBe(expected);
  });
});
