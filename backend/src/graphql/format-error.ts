import { unwrapResolverError } from '@apollo/server/errors';
import { type GraphQLFormattedError } from 'graphql';
import {
  AppError,
  ERROR_CODES,
  INTERNAL_ERROR_MESSAGE,
  INVALID_QUERY_MESSAGE,
} from '../lib/errors';
import { logger } from '../lib/logger';

const GRAPHQL_VALIDATION_CODES = new Set<string>([
  'BAD_REQUEST',
  'BAD_USER_INPUT',
  'GRAPHQL_VALIDATION_FAILED',
  'GRAPHQL_PARSE_FAILED',
  'OPERATION_RESOLUTION_FAILURE',
]);

export function formatGraphQLError(
  formattedError: GraphQLFormattedError,
  error: unknown,
): GraphQLFormattedError {
  const unwrapped = unwrapResolverError(error);

  if (unwrapped instanceof AppError) {
    const extensions = unwrapped.fields
      ? { code: unwrapped.code, fields: unwrapped.fields }
      : { code: unwrapped.code };

    return {
      message: unwrapped.message,
      extensions,
    };
  }

  const rawCode = formattedError.extensions?.code;
  if (typeof rawCode === 'string' && GRAPHQL_VALIDATION_CODES.has(rawCode)) {
    return {
      message: INVALID_QUERY_MESSAGE,
      extensions: { code: ERROR_CODES.VALIDATION },
    };
  }

  const normalized = unwrapped instanceof Error ? unwrapped : new Error(String(unwrapped));
  logger.error('error.unhandled', {
    message: normalized.message,
    stack: normalized.stack,
  });

  return {
    message: INTERNAL_ERROR_MESSAGE,
    extensions: { code: ERROR_CODES.INTERNAL },
  };
}
