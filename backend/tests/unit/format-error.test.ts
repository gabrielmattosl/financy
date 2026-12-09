import { GraphQLError, type GraphQLFormattedError } from 'graphql';
import { describe, expect, it, vi } from 'vitest';
import { formatGraphQLError } from '../../src/graphql/format-error';
import { AppError, type ErrorCode } from '../../src/lib/errors';
import { logger } from '../../src/lib/logger';

interface FormattedErrorAssertions {
  message: string;
  code: string;
  fields?: Array<{ field: string; message: string }>;
  extensions: Record<string, unknown>;
}

function assertFormattedError(formatted: GraphQLFormattedError): FormattedErrorAssertions {
  const extensions = formatted.extensions;

  if (!extensions || typeof extensions.code !== 'string') {
    throw new Error('esperava extensions.code como string no erro formatado');
  }

  return {
    message: formatted.message,
    code: extensions.code,
    fields: Array.isArray(extensions.fields)
      ? (extensions.fields as Array<{ field: string; message: string }>)
      : undefined,
    extensions,
  };
}

describe('formatGraphQLError', () => {
  it.each<[ErrorCode, string]>([
    ['UNAUTHENTICATED', 'Sua sessão expirou. Entre novamente.'],
    ['EMAIL_TAKEN', 'Este e-mail já está cadastrado.'],
    ['INVALID_CREDENTIALS', 'E-mail ou senha inválidos.'],
    ['NOT_FOUND', 'Registro não encontrado.'],
    ['CATEGORY_DUPLICATE', 'Você já tem uma categoria com esse título.'],
  ])('preserva erro conhecido %s sem incluir stacktrace', (code, message) => {
    const appError = new AppError(code, message);
    const formattedInput: GraphQLFormattedError = {
      message,
      extensions: {
        code,
        stacktrace: ['Error: leak', 'at resolver.ts:10'],
      },
    };

    const result = assertFormattedError(formatGraphQLError(formattedInput, appError));

    expect(result.code).toBe(code);
    expect(result.message).toBe(message);
    expect(result.extensions).toEqual({ code });
  });

  it('preserva extensions.fields em erros VALIDATION da aplicação', () => {
    const fields = [{ field: 'email', message: 'Informe um e-mail válido.' }];
    const appError = new AppError('VALIDATION', 'Dados inválidos.', fields);
    const formattedInput: GraphQLFormattedError = {
      message: 'Dados inválidos.',
      extensions: { code: 'VALIDATION', fields },
    };

    const result = assertFormattedError(formatGraphQLError(formattedInput, appError));

    expect(result.code).toBe('VALIDATION');
    expect(result.message).toBe('Dados inválidos.');
    expect(result.fields).toEqual(fields);
  });

  it.each(['BAD_USER_INPUT', 'GRAPHQL_VALIDATION_FAILED', 'GRAPHQL_PARSE_FAILED'])(
    'mapeia %s do GraphQL para VALIDATION com mensagem genérica de consulta inválida',
    (graphqlCode) => {
      const graphqlError = new GraphQLError('Cannot query field "x" on type "Query".', {
        extensions: { code: graphqlCode },
      });
      const formattedInput: GraphQLFormattedError = {
        message: graphqlError.message,
        extensions: { code: graphqlCode, stacktrace: ['GraphQLError: ...'] },
      };

      const result = assertFormattedError(formatGraphQLError(formattedInput, graphqlError));

      expect(result.code).toBe('VALIDATION');
      expect(result.message).toBe('Consulta inválida.');
      expect(result.extensions).toEqual({ code: 'VALIDATION' });
    },
  );

  it('converte erro inesperado em INTERNAL sem vazar mensagem, stack nem nome de tabela e loga error.unhandled', () => {
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
    const unexpected = new Error(
      'SQLITE_ERROR: no such table: Transaction at prisma/dev.db',
    );
    const wrapped = new GraphQLError(unexpected.message, { originalError: unexpected });
    const formattedInput: GraphQLFormattedError = {
      message: unexpected.message,
      extensions: {
        code: 'INTERNAL_SERVER_ERROR',
        stacktrace: unexpected.stack?.split('\n'),
      },
    };

    try {
      const result = assertFormattedError(formatGraphQLError(formattedInput, wrapped));
      const serialized = JSON.stringify(result);

      expect(result.code).toBe('INTERNAL');
      expect(result.message).toBe('Não foi possível completar a ação. Tente novamente.');
      expect(result.extensions).toEqual({ code: 'INTERNAL' });
      expect(serialized).not.toContain('SQLITE_ERROR');
      expect(serialized).not.toContain('Transaction');
      expect(serialized).not.toContain('stacktrace');
      expect(errorSpy).toHaveBeenCalledWith(
        'error.unhandled',
        expect.objectContaining({
          message: unexpected.message,
        }),
      );
    } finally {
      errorSpy.mockRestore();
    }
  });
});
