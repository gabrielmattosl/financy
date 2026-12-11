import { type GraphQLContext } from '../context';
import { AppError, ERROR_CODES } from './errors';
import { logger } from './logger';

export const UNAUTHENTICATED_MESSAGE = 'Sua sessão expirou. Entre novamente.';

export function throwUnauthenticated(): never {
  logger.warn('auth.unauthenticated');
  throw new AppError(ERROR_CODES.UNAUTHENTICATED, UNAUTHENTICATED_MESSAGE);
}

export function requireAuth(context: GraphQLContext): string {
  if (!context.userId) {
    throwUnauthenticated();
  }

  return context.userId;
}
