import { describe, expect, it, vi } from 'vitest';
import { type GraphQLContext } from '../../src/context';
import { requireAuth, UNAUTHENTICATED_MESSAGE } from '../../src/lib/auth-guard';
import { AppError, ERROR_CODES } from '../../src/lib/errors';
import { logger } from '../../src/lib/logger';

describe('guarda de autenticação (requireAuth)', () => {
  it('retorna o userId quando a sessão está autenticada', () => {
    const userId = requireAuth({
      token: 'token-qualquer',
      userId: 'user-123',
    });

    expect(userId).toBe('user-123');
  });

  const unauthenticatedCases: Array<[string, GraphQLContext]> = [
    ['contexto vazio', {}],
    [
      'userId indefinido com token presente',
      { token: 'token-secreto-nao-logar', userId: undefined },
    ],
    ['userId vazio', { token: 'outro-token-secreto', userId: '' }],
  ];

  it.each(unauthenticatedCases)(
    'lança UNAUTHENTICATED e loga auth.unauthenticated sem vazar token quando %s',
    (_label, context) => {
      const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);

      try {
        let thrown: unknown;
        try {
          requireAuth(context);
        } catch (error) {
          thrown = error;
        }

        expect(thrown).toBeInstanceOf(AppError);
        const appError = thrown as AppError;
        expect(appError.code).toBe(ERROR_CODES.UNAUTHENTICATED);
        expect(appError.message).toBe(UNAUTHENTICATED_MESSAGE);
        expect(appError.message).toBe('Sua sessão expirou. Entre novamente.');
        expect(appError.extensions).toEqual({ code: ERROR_CODES.UNAUTHENTICATED });

        expect(warnSpy).toHaveBeenCalledTimes(1);
        const [event, meta] = warnSpy.mock.calls[0];
        expect(event).toBe('auth.unauthenticated');
        expect(meta).toBeUndefined();
        if (context.token) {
          expect(JSON.stringify(warnSpy.mock.calls)).not.toContain(context.token);
        }
      } finally {
        warnSpy.mockRestore();
      }
    },
  );
});
