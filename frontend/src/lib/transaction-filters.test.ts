import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  buildTransactionFilterVariable,
  clearTransactionFilters,
  getClearedTransactionFilters,
  getDefaultTransactionFilters,
  hasActiveTransactionFilters,
  readTransactionFilters,
  TRANSACTION_FILTERS_STORAGE_KEY,
  type TransactionFiltersState,
  writeTransactionFilters,
} from './transaction-filters';

const FIXED_NOW = new Date(2026, 11, 16, 12, 0, 0);
const USER_A_ID = 'user-a';
const USER_B_ID = 'user-b';

beforeEach(() => {
  sessionStorage.clear();
});

afterEach(() => {
  sessionStorage.clear();
});

describe('transaction-filters — leitura e gravação no sessionStorage', () => {
  it('devolve o padrão (mês e ano atuais, página 1, resto Todos) quando não há nada guardado', () => {
    expect(readTransactionFilters(USER_A_ID, FIXED_NOW)).toEqual({
      search: '',
      type: 'ALL',
      category: 'ALL',
      month: 12,
      year: 2026,
      page: 1,
    });
  });

  it('grava com o usuário A e lê com o usuário A preservando os filtros de A', () => {
    const saved: TransactionFiltersState = {
      search: 'aluguel',
      type: 'EXPENSE',
      category: 'cat-moradia',
      month: 11,
      year: 2026,
      page: 3,
    };

    writeTransactionFilters(USER_A_ID, saved);

    expect(readTransactionFilters(USER_A_ID, FIXED_NOW)).toEqual(saved);
  });

  it('grava com o usuário A e lê com o usuário B devolvendo o padrão', () => {
    const savedByA: TransactionFiltersState = {
      search: 'aluguel apto 302',
      type: 'EXPENSE',
      category: 'cat-moradia',
      month: 11,
      year: 2026,
      page: 2,
    };

    writeTransactionFilters(USER_A_ID, savedByA);

    expect(readTransactionFilters(USER_B_ID, FIXED_NOW)).toEqual(
      getDefaultTransactionFilters(FIXED_NOW),
    );

    // Caso de controle: o próprio usuário A continua lendo seus filtros
    expect(readTransactionFilters(USER_A_ID, FIXED_NOW)).toEqual(savedByA);
  });

  it('devolve o padrão quando o formato guardado é o antigo sem userId', () => {
    const legacyPayload: TransactionFiltersState = {
      search: 'aluguel apto 302',
      type: 'EXPENSE',
      category: 'cat-moradia',
      month: 11,
      year: 2026,
      page: 2,
    };
    sessionStorage.setItem(TRANSACTION_FILTERS_STORAGE_KEY, JSON.stringify(legacyPayload));

    expect(readTransactionFilters(USER_A_ID, FIXED_NOW)).toEqual(
      getDefaultTransactionFilters(FIXED_NOW),
    );

    // Caso de controle: o formato novo com userId é lido normalmente
    writeTransactionFilters(USER_A_ID, legacyPayload);
    expect(readTransactionFilters(USER_A_ID, FIXED_NOW)).toEqual(legacyPayload);
  });

  it.each<[string, string]>([
    ['página negativa', JSON.stringify({ userId: USER_A_ID, filters: { page: -1 } })],
    ['texto inválido', 'texto qualquer'],
    [
      'mês fora da faixa',
      JSON.stringify({
        userId: USER_A_ID,
        filters: { ...getDefaultTransactionFilters(FIXED_NOW), month: 13 },
      }),
    ],
    [
      'período incompleto (só mês)',
      JSON.stringify({
        userId: USER_A_ID,
        filters: { ...getDefaultTransactionFilters(FIXED_NOW), month: 5, year: null },
      }),
    ],
    [
      'tipo inválido',
      JSON.stringify({
        userId: USER_A_ID,
        filters: { ...getDefaultTransactionFilters(FIXED_NOW), type: 'OUTRO' },
      }),
    ],
    [
      'userId vazio',
      JSON.stringify({
        userId: '',
        filters: getDefaultTransactionFilters(FIXED_NOW),
      }),
    ],
  ])('devolve o padrão quando o valor guardado é inválido (%s)', (_label, raw) => {
    sessionStorage.setItem(TRANSACTION_FILTERS_STORAGE_KEY, raw);

    expect(readTransactionFilters(USER_A_ID, FIXED_NOW)).toEqual(
      getDefaultTransactionFilters(FIXED_NOW),
    );

    // Caso de controle: valor válido na mesma chave é preservado
    const valid: TransactionFiltersState = {
      search: 'mercado',
      type: 'INCOME',
      category: 'UNCATEGORIZED',
      month: null,
      year: null,
      page: 2,
    };
    writeTransactionFilters(USER_A_ID, valid);
    expect(readTransactionFilters(USER_A_ID, FIXED_NOW)).toEqual(valid);
  });

  it('clearTransactionFilters apaga a chave do sessionStorage', () => {
    writeTransactionFilters(USER_A_ID, getDefaultTransactionFilters(FIXED_NOW));
    expect(sessionStorage.getItem(TRANSACTION_FILTERS_STORAGE_KEY)).not.toBeNull();

    clearTransactionFilters();

    expect(sessionStorage.getItem(TRANSACTION_FILTERS_STORAGE_KEY)).toBeNull();
  });
});

describe('hasActiveTransactionFilters', () => {
  it('considera o período padrão (mês atual) como filtro ativo', () => {
    expect(hasActiveTransactionFilters(getDefaultTransactionFilters(FIXED_NOW))).toBe(true);
  });

  it('retorna false quando todos os filtros estão limpos (inclusive período)', () => {
    expect(hasActiveTransactionFilters(getClearedTransactionFilters())).toBe(false);
  });

  it.each<[string, Partial<TransactionFiltersState>]>([
    ['busca preenchida', { search: 'café' }],
    ['tipo filtrado', { type: 'EXPENSE' }],
    ['categoria filtrada', { category: 'cat-1' }],
    ['sem categoria', { category: 'UNCATEGORIZED' }],
    ['período específico', { month: 1, year: 2026 }],
  ])('retorna true quando há filtro ativo (%s)', (_label, patch) => {
    const filters: TransactionFiltersState = {
      ...getClearedTransactionFilters(),
      ...patch,
    };

    expect(hasActiveTransactionFilters(filters)).toBe(true);
  });
});

describe('buildTransactionFilterVariable', () => {
  it('envia uncategorized: true sem categoryId quando categoria é UNCATEGORIZED', () => {
    const result = buildTransactionFilterVariable({
      search: '  aluguel  ',
      type: 'EXPENSE',
      category: 'UNCATEGORIZED',
      month: 11,
      year: 2026,
      page: 1,
    });

    expect(result).toEqual({
      search: 'aluguel',
      type: 'EXPENSE',
      uncategorized: true,
      month: 11,
      year: 2026,
    });
    expect(result).not.toHaveProperty('categoryId');
  });

  it('envia categoryId sem uncategorized quando categoria específica é selecionada', () => {
    const result = buildTransactionFilterVariable({
      search: '   ',
      type: 'ALL',
      category: 'cat-1',
      month: null,
      year: null,
      page: 1,
    });

    expect(result).toEqual({
      categoryId: 'cat-1',
    });
    expect(result).not.toHaveProperty('uncategorized');
  });

  it('retorna undefined quando nenhum filtro está ativo', () => {
    expect(buildTransactionFilterVariable(getClearedTransactionFilters())).toBeUndefined();
  });
});
