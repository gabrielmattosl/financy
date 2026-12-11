import { type Request } from 'express';
import jwt from 'jsonwebtoken';
import { describe, expect, it, vi } from 'vitest';
import { createContext, extractBearerToken } from '../../src/context';
import { signAccessToken } from '../../src/lib/jwt';

const TEST_SECRET = 'segredo-de-teste-unitario-contexto-com-32-chars';
const OTHER_SECRET = 'outro-segredo-diferente-para-teste-com-32-chars';

function createUnsignedNoneToken(sub: string): string {
  const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ sub })).toString('base64url');
  return `${header}.${payload}.`;
}

describe('contexto GraphQL (extração de Bearer e verificação JWT)', () => {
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
      ['Bearer sem espaço nem token', 'Bearer'],
      ['Bearer sem token', 'Bearer '],
      ['Bearer com múltiplos segmentos', 'Bearer token1 token2'],
    ])('retorna undefined quando Authorization é %s', (_label, header) => {
      expect(extractBearerToken(header)).toBeUndefined();
    });
  });

  describe('createContext', () => {
    it('mantém userId indefinido quando jwtSecret e authService não são informados', async () => {
      const req = {
        headers: { authorization: 'Bearer token-de-teste' },
      } as Request;

      const context = await createContext(req);

      expect(context).toEqual({
        token: 'token-de-teste',
        userId: undefined,
      });
    });

    it('define userId quando o token HS256 é válido e o usuário existe', async () => {
      const token = signAccessToken('user-42', { secret: TEST_SECRET, expiresIn: '1h' });
      const findPublicUserById = vi.fn().mockResolvedValue({
        id: 'user-42',
        name: 'Maria Silva',
        email: 'maria@example.com',
        createdAt: '2026-12-11T12:00:00.000Z',
      });
      const req = {
        headers: { authorization: `Bearer ${token}` },
      } as Request;

      const context = await createContext(req, {
        jwtSecret: TEST_SECRET,
        authService: { findPublicUserById },
      });

      expect(findPublicUserById).toHaveBeenCalledWith('user-42');
      expect(context).toEqual({
        token,
        userId: 'user-42',
      });
    });

    it('mantém userId indefinido quando o usuário do token não existe mais', async () => {
      const token = signAccessToken('user-removido', { secret: TEST_SECRET, expiresIn: '1h' });
      const findPublicUserById = vi.fn().mockResolvedValue(null);
      const req = {
        headers: { authorization: `Bearer ${token}` },
      } as Request;

      const context = await createContext(req, {
        jwtSecret: TEST_SECRET,
        authService: { findPublicUserById },
      });

      expect(findPublicUserById).toHaveBeenCalledWith('user-removido');
      expect(context).toEqual({
        token,
        userId: undefined,
      });
    });

    it.each([
      ['ausente', undefined],
      ['Bearer sem token', 'Bearer '],
      ['lixo aleatório', 'Bearer lixo.aleatorio.invalido'],
      [
        'assinado com outro segredo',
        `Bearer ${signAccessToken('user-42', { secret: OTHER_SECRET, expiresIn: '1h' })}`,
      ],
      [
        'expirado',
        `Bearer ${signAccessToken('user-42', { secret: TEST_SECRET, expiresIn: '-1s' })}`,
      ],
      ['algoritmo none', `Bearer ${createUnsignedNoneToken('user-42')}`],
      [
        'HS512 com o mesmo segredo',
        `Bearer ${jwt.sign({}, TEST_SECRET, { algorithm: 'HS512', subject: 'user-42', expiresIn: '1h' })}`,
      ],
    ])(
      'mantém userId indefinido sem consultar AuthService quando o token é %s',
      async (_label, authorization) => {
        const findPublicUserById = vi.fn();
        const req = {
          headers: authorization ? { authorization } : {},
        } as Request;

        const context = await createContext(req, {
          jwtSecret: TEST_SECRET,
          authService: { findPublicUserById },
        });

        expect(context.userId).toBeUndefined();
        expect(findPublicUserById).not.toHaveBeenCalled();
      },
    );
  });
});
