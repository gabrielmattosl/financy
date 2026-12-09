import { type Request } from 'express';
import { describe, expect, it } from 'vitest';
import { createContext, extractBearerToken } from '../../src/context';

describe('contexto GraphQL (extração de Bearer)', () => {
  describe('extractBearerToken', () => {
    it('extrai o token quando o cabeçalho usa Bearer', () => {
      expect(extractBearerToken('Bearer meu-token-jwt')).toBe('meu-token-jwt');
    });

    it('aceita o esquema Bearer sem diferenciar maiúsculas e minúsculas', () => {
      expect(extractBearerToken('bearer outro-token')).toBe('outro-token');
    });

    it.each([
      ['ausente', undefined],
      ['vazio', ''],
      ['só espaços', '   '],
      ['esquema diferente', 'Basic dXNlcjpwYXNz'],
      ['Bearer sem token', 'Bearer '],
      ['Bearer com múltiplos segmentos', 'Bearer token1 token2'],
    ])('retorna undefined quando Authorization é %s', (_label, header) => {
      expect(extractBearerToken(header)).toBeUndefined();
    });
  });

  describe('createContext', () => {
    it('expõe o token extraído da requisição e mantém userId indefinido nesta fase', () => {
      const req = {
        headers: { authorization: 'Bearer token-de-teste' },
      } as Request;

      const context = createContext(req);

      expect(context).toEqual({
        token: 'token-de-teste',
        userId: undefined,
      });
    });

    it('retorna token indefinido quando a requisição não tem Authorization', () => {
      const req = { headers: {} } as Request;

      const context = createContext(req);

      expect(context).toEqual({
        token: undefined,
        userId: undefined,
      });
    });
  });
});
