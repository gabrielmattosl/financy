import { describe, expect, it } from 'vitest';

import { hasNameChanged } from './profile-helpers';

describe('hasNameChanged', () => {
  it.each<[string, string, string, boolean]>([
    ['igual', 'Ana Souza', 'Ana Souza', false],
    ['igual com espaços nas pontas', 'Ana Souza', '  Ana Souza  ', false],
    ['diferente', 'Ana Souza', 'Ana Paula', true],
    ['vazio com nome atual preenchido', 'Ana Souza', '', true],
    ['apenas espaços com nome atual preenchido', 'Ana Souza', '   ', true],
    ['ambos vazios', '', '', false],
  ])('retorna %4$s para caso: %s', (_label, current, typed, expected) => {
    expect(hasNameChanged(current, typed)).toBe(expected);
  });
});
