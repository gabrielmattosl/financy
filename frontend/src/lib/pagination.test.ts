import { describe, expect, it } from 'vitest';

import { getPaginationItems, type PaginationItem } from './pagination';

describe('getPaginationItems', () => {
  it.each<[number, number, PaginationItem[]]>([
    [1, 0, []],
    [1, 1, [1]],
    [1, 3, [1, 2, 3]],
    [1, 7, [1, 2, 3, 4, 5, 6, 7]],
    [1, 12, [1, 2, 3, 4, 5, '…', 12]],
    [4, 12, [1, 2, 3, 4, 5, '…', 12]],
    [5, 12, [1, '…', 4, 5, 6, '…', 12]],
    [6, 12, [1, '…', 5, 6, 7, '…', 12]],
    [8, 12, [1, '…', 7, 8, 9, '…', 12]],
    [9, 12, [1, '…', 8, 9, 10, 11, 12]],
    [12, 12, [1, '…', 8, 9, 10, 11, 12]],
  ])('página %i de %i gera %j', (page, totalPages, expected) => {
    const items = getPaginationItems(page, totalPages);

    expect(items).toEqual(expected);
    expect(items.length).toBeLessThanOrEqual(7);
  });
});
