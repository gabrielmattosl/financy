import jwt from 'jsonwebtoken';
import { describe, expect, it } from 'vitest';
import { JWT_ALGORITHM, signAccessToken, verifyAccessToken } from '../../src/lib/jwt';

const TEST_SECRET = 'segredo-de-teste-financy-com-mais-de-32-caracteres';
const OTHER_SECRET = 'outro-segredo-diferente-para-testes-unitarios-financy';

describe('jwt (HS256)', () => {
  it('assina token HS256 com sub igual ao userId e verifica corretamente', () => {
    const token = signAccessToken('user-123', {
      secret: TEST_SECRET,
      expiresIn: '7d',
    });

    const decoded = jwt.decode(token, { complete: true });
    expect(decoded?.header.alg).toBe(JWT_ALGORITHM);

    const verified = verifyAccessToken(token, TEST_SECRET);
    expect(verified).toEqual({ sub: 'user-123' });
  });

  it('recusa token assinado com segredo diferente', () => {
    const token = signAccessToken('user-123', {
      secret: TEST_SECRET,
      expiresIn: '7d',
    });

    expect(verifyAccessToken(token, OTHER_SECRET)).toBeNull();
  });

  it('recusa token expirado', () => {
    const expiredToken = signAccessToken('user-123', {
      secret: TEST_SECRET,
      expiresIn: '-1s',
    });

    expect(verifyAccessToken(expiredToken, TEST_SECRET)).toBeNull();
  });

  it.each(['HS384', 'HS512'] as const)(
    'recusa token assinado com algoritmo %s diferente de HS256',
    (algorithm) => {
      const token = jwt.sign({}, TEST_SECRET, {
        algorithm,
        subject: 'user-123',
        expiresIn: '1h',
      });

      expect(verifyAccessToken(token, TEST_SECRET)).toBeNull();
    },
  );

  it('recusa token sem assinatura (algoritmo none)', () => {
    const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ sub: 'user-123' })).toString('base64url');
    const unsignedToken = `${header}.${payload}.`;

    expect(verifyAccessToken(unsignedToken, TEST_SECRET)).toBeNull();
  });

  it('recusa token malformado ou sem claim sub', () => {
    const tokenWithoutSub = jwt.sign({ role: 'user' }, TEST_SECRET, {
      algorithm: 'HS256',
      expiresIn: '1h',
    });

    expect(verifyAccessToken('token-invalido', TEST_SECRET)).toBeNull();
    expect(verifyAccessToken(tokenWithoutSub, TEST_SECRET)).toBeNull();
  });
});
