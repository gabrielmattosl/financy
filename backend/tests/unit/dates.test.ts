import { describe, expect, it } from 'vitest';
import { formatCivilDate, monthRange, parseCivilDate } from '../../src/lib/dates';

describe('Datas civis (lib/dates)', () => {
  describe('parseCivilDate e formatCivilDate', () => {
    it.each(['2000-01-01', '2024-02-29', '2026-01-01', '2026-12-31', '2030-07-15', '2100-12-31'])(
      'converte %s para 12:00:00Z e formata de volta sem mudar o dia',
      (dateText) => {
        const parsed = parseCivilDate(dateText);
        expect(parsed.toISOString()).toBe(`${dateText}T12:00:00.000Z`);
        expect(formatCivilDate(parsed)).toBe(dateText);
      },
    );

    it.each([
      ['formato sem zero à esquerda', '2026-2-1'],
      ['formato brasileiro', '14/12/2026'],
      ['texto vazio', ''],
      ['dia inexistente em fevereiro', '2026-02-30'],
      ['29 de fevereiro em ano não bissexto', '2025-02-29'],
      ['mês 13', '2026-13-01'],
      ['mês 00', '2026-00-10'],
      ['dia 00', '2026-05-00'],
      ['dia 31 em abril', '2026-04-31'],
      ['antes da faixa mínima (1999-12-31)', '1999-12-31'],
      ['depois da faixa máxima (2101-01-01)', '2101-01-01'],
      ['com horário ISO', '2026-05-10T12:00:00Z'],
    ])('recusa data inválida: %s (%s)', (_label, invalidDate) => {
      expect(() => parseCivilDate(invalidDate)).toThrow();
      expect(formatCivilDate(parseCivilDate('2026-05-10'))).toBe('2026-05-10');
    });
  });

  describe('monthRange', () => {
    it.each([
      [1, 2026, '2026-01-01T00:00:00.000Z', '2026-02-01T00:00:00.000Z'],
      [2, 2024, '2024-02-01T00:00:00.000Z', '2024-03-01T00:00:00.000Z'],
      [12, 2026, '2026-12-01T00:00:00.000Z', '2027-01-01T00:00:00.000Z'],
      [12, 2100, '2100-12-01T00:00:00.000Z', '2101-01-01T00:00:00.000Z'],
    ])('retorna intervalo [gte, lt) correto para %i/%i', (month, year, expectedGte, expectedLt) => {
      const range = monthRange(month, year);
      expect(range.gte.toISOString()).toBe(expectedGte);
      expect(range.lt.toISOString()).toBe(expectedLt);
    });

    it.each([
      ['mês 0', 0, 2026],
      ['mês 13', 13, 2026],
      ['mês decimal', 5.5, 2026],
      ['ano 1999', 1, 1999],
      ['ano 2101', 1, 2101],
      ['ano decimal', 1, 2026.5],
    ])('recusa mês/ano fora da faixa: %s', (_label, month, year) => {
      expect(() => monthRange(month, year)).toThrow();
      expect(monthRange(12, 2026).gte.toISOString()).toBe('2026-12-01T00:00:00.000Z');
    });
  });
});
