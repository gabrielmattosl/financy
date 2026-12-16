export type PaginationItem = number | '…';

const ELLIPSIS: PaginationItem = '…';
const MAX_VISIBLE_ITEMS = 7;
const EDGE_THRESHOLD = 4;

function buildRange(start: number, end: number): number[] {
  const result: number[] = [];

  for (let current = start; current <= end; current += 1) {
    result.push(current);
  }

  return result;
}

export function getPaginationItems(page: number, totalPages: number): PaginationItem[] {
  if (totalPages <= 0) {
    return [];
  }

  if (totalPages <= MAX_VISIBLE_ITEMS) {
    return buildRange(1, totalPages);
  }

  const current = Math.min(Math.max(1, page), totalPages);

  if (current <= EDGE_THRESHOLD) {
    return [...buildRange(1, EDGE_THRESHOLD + 1), ELLIPSIS, totalPages];
  }

  if (current >= totalPages - (EDGE_THRESHOLD - 1)) {
    return [1, ELLIPSIS, ...buildRange(totalPages - EDGE_THRESHOLD, totalPages)];
  }

  return [1, ELLIPSIS, current - 1, current, current + 1, ELLIPSIS, totalPages];
}
