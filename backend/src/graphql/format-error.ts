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

function formatAppError(error: AppError): GraphQLFormattedError {
  const extensions = error.fields
    ? { code: error.code, fields: error.fields }
    : { code: error.code };

  return {
    message: error.message,
    extensions,
  };
}

function isGraphQLValidationError(formattedError: GraphQLFormattedError): boolean {
  const rawCode = formattedError.extensions?.code;
  return typeof rawCode === 'string' && GRAPHQL_VALIDATION_CODES.has(rawCode);
}

function toError(value: unknown): Error {
  if (value instanceof Error) {
    return value;
  }

  return new Error(String(value));
}

export function formatGraphQLError(
  formattedError: GraphQLFormattedError,
  error: unknown,
): GraphQLFormattedError {
  const unwrapped = unwrapResolverError(error);

  if (unwrapped instanceof AppError) {
    return formatAppError(unwrapped);
  }

  if (isGraphQLValidationError(formattedError)) {
    return {
      message: INVALID_QUERY_MESSAGE,
      extensions: { code: ERROR_CODES.VALIDATION },
    };
  }

  const normalized = toError(unwrapped);
  logger.error('error.unhandled', {
    message: normalized.message,
    stack: normalized.stack,
  });

  return {
    message: INTERNAL_ERROR_MESSAGE,
    extensions: { code: ERROR_CODES.INTERNAL },
  };
}
