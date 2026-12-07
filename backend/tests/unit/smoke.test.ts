import { describe, expect, it } from 'vitest';
import { SERVICE_NAME } from '../../src/server';

describe('backend tooling', () => {
  it('executa testes no Vitest em ambiente test', () => {
    expect(process.env.NODE_ENV).toBe('test');
    expect(SERVICE_NAME).toBe('financy-backend');
  });
});
