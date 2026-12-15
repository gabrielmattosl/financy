import { CombinedGraphQLErrors } from '@apollo/client/errors';

export const GRAPHQL_ERROR_CODES = {
  unauthenticated: 'UNAUTHENTICATED',
  invalidCredentials: 'INVALID_CREDENTIALS',
  emailTaken: 'EMAIL_TAKEN',
  validation: 'VALIDATION',
} as const;

export interface ValidationFieldError {
  field: string;
  message: string;
}

export function isUnauthenticatedError(error: unknown): boolean {
  if (!CombinedGraphQLErrors.is(error)) {
    return false;
  }

  return error.errors.some(
    (graphQLError) => graphQLError.extensions?.code === GRAPHQL_ERROR_CODES.unauthenticated,
  );
}

export function getGraphQLErrorCode(error: unknown): string | null {
  if (!CombinedGraphQLErrors.is(error)) {
    return null;
  }

  const code = error.errors[0]?.extensions?.code;
  return typeof code === 'string' ? code : null;
}

export function getValidationFieldErrors(error: unknown): ValidationFieldError[] {
  if (!CombinedGraphQLErrors.is(error)) {
    return [];
  }

  const firstError = error.errors[0];
  if (firstError?.extensions?.code !== GRAPHQL_ERROR_CODES.validation) {
    return [];
  }

  const rawFields = firstError.extensions.fields;
  if (!Array.isArray(rawFields)) {
    return [];
  }

  return rawFields.filter(
    (item): item is ValidationFieldError =>
      typeof item === 'object' &&
      item !== null &&
      typeof item.field === 'string' &&
      typeof item.message === 'string',
  );
}
