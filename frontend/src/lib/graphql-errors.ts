import { CombinedGraphQLErrors } from '@apollo/client/errors';

export function isUnauthenticatedError(error: unknown): boolean {
  if (!CombinedGraphQLErrors.is(error)) {
    return false;
  }

  return error.errors.some((graphQLError) => graphQLError.extensions?.code === 'UNAUTHENTICATED');
}
