import { describe, expect, it } from 'vitest';

import { cn } from '@/lib/utils';

describe('cn', () => {
  it.each([
    ['sm:max-w-sm', 'sm:max-w-auth', 'sm:max-w-auth'],
    ['max-w-sm', 'max-w-content', 'max-w-content'],
    ['shadow-lg', 'shadow-overlay', 'shadow-overlay'],
    [
      'data-[size=default]:sm:max-w-sm',
      'data-[size=default]:sm:max-w-auth',
      'data-[size=default]:sm:max-w-auth',
    ],
  ])('resolve conflito entre "%s" e "%s" mantendo "%s"', (baseClass, overrideClass, expected) => {
    expect(cn(baseClass, overrideClass)).toBe(expected);
  });

  it('mantém classes que não conflitam (controle)', () => {
    expect(cn('text-sm', 'text-gray-500')).toBe('text-sm text-gray-500');
  });
});
