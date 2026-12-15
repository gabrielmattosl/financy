import { CombinedGraphQLErrors } from '@apollo/client/errors';

const UNAUTHENTICATED_CODE = 'UNAUTHENTICATED';

export function isUnauthenticatedError(error: unknown): boolean {
  if (!CombinedGraphQLErrors.is(error)) {
    return false;
  }

  return error.errors.some(
    (graphQLError) => graphQLError.extensions?.code === UNAUTHENTICATED_CODE,
  );
}
