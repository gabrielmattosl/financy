import { describe, expect, it } from 'vitest';

import {
  formatCivilDate,
  formatCurrency,
  formatItemCount,
  formatResultsRange,
  formatSignedCurrency,
  formatTransactionAmount,
  getInitials,
  type TransactionFormatType,
} from './format';

const NBSP = '\u00a0';

describe('formatCurrency', () => {
  it.each<[number, string]>([
    [0, `R$${NBSP}0,00`],
    [-0, `R$${NBSP}0,00`],
    [1, `R$${NBSP}0,01`],
    [123456, `R$${NBSP}1.234,56`],
    [2000000000, `R$${NBSP}20.000.000,00`],
    [-500, `- R$${NBSP}5,00`],
    [-123456, `- R$${NBSP}1.234,56`],
    [-3000000000, `- R$${NBSP}30.000.000,00`],
  ])('formata %i centavos como "%s"', (cents, expected) => {
    expect(formatCurrency(cents)).toBe(expected);
  });
});

describe('formatSignedCurrency', () => {
  it.each<[number, string]>([
    [100, `+ R$${NBSP}1,00`],
    [123456, `+ R$${NBSP}1.234,56`],
    [2000000000, `+ R$${NBSP}20.000.000,00`],
    [-100, `- R$${NBSP}1,00`],
    [-3000000000, `- R$${NBSP}30.000.000,00`],
    [0, `R$${NBSP}0,00`],
    [-0, `R$${NBSP}0,00`],
  ])('formata saldo %i centavos com sinal como "%s"', (cents, expected) => {
    expect(formatSignedCurrency(cents)).toBe(expected);
  });
});

describe('formatTransactionAmount', () => {
  it.each<[number, TransactionFormatType, string]>([
    [1, 'INCOME', `+ R$${NBSP}0,01`],
    [34025, 'INCOME', `+ R$${NBSP}340,25`],
    [123456, 'INCOME', `+ R$${NBSP}1.234,56`],
    [2000000000, 'INCOME', `+ R$${NBSP}20.000.000,00`],
    [500, 'EXPENSE', `- R$${NBSP}5,00`],
    [8950, 'EXPENSE', `- R$${NBSP}89,50`],
    [123456, 'EXPENSE', `- R$${NBSP}1.234,56`],
  ])('formata %i centavos do tipo %s como "%s"', (cents, type, expected) => {
    expect(formatTransactionAmount(cents, type)).toBe(expected);
  });
});

describe('formatCivilDate', () => {
  it.each<[string, string]>([
    ['2026-12-14', '14/12/26'],
    ['2026-01-01', '01/01/26'],
    ['2000-02-29', '29/02/00'],
    ['2100-12-31', '31/12/00'],
  ])('reordena a data civil "%s" para "%s" sem conversão de fuso', (input, expected) => {
    expect(formatCivilDate(input)).toBe(expected);
  });
});

describe('getInitials', () => {
  it.each<[string, string]>([
    ['Ana', 'AN'],
    ['ana maria silva', 'AS'],
    ['  Ágata  Souza ', 'ÁS'],
    ['João Silva', 'JS'],
    ['A', 'A'],
    ['   ', ''],
  ])('extrai as iniciais de "%s" como "%s"', (name, expected) => {
    expect(getInitials(name)).toBe(expected);
  });
});

describe('formatItemCount', () => {
  it.each<[number, string]>([
    [0, '0 itens'],
    [1, '1 item'],
    [2, '2 itens'],
    [15, '15 itens'],
  ])('formata %i como "%s"', (count, expected) => {
    expect(formatItemCount(count)).toBe(expected);
  });
});

describe('formatResultsRange', () => {
  it.each<[number, number, number, string]>([
    [1, 10, 1, '1 a 1 | 1 resultado'],
    [1, 10, 10, '1 a 10 | 10 resultados'],
    [1, 10, 27, '1 a 10 | 27 resultados'],
    [2, 10, 27, '11 a 20 | 27 resultados'],
    [3, 10, 27, '21 a 27 | 27 resultados'],
    [1, 10, 0, ''],
    [4, 10, 27, ''],
  ])('formata página %i (tamanho %i, total %i) como "%s"', (page, pageSize, total, expected) => {
    expect(formatResultsRange(page, pageSize, total)).toBe(expected);
  });
});
