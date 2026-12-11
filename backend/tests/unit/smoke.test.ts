import { describe, expect, it } from 'vitest';

describe('backend tooling', () => {
  it('executa testes no Vitest em ambiente test', () => {
    expect(process.env.NODE_ENV).toBe('errado');
  });
});
