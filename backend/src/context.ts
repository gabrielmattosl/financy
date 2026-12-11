import { type Request } from 'express';
import { verifyAccessToken } from './lib/jwt';
import { type AuthService } from './modules/auth/auth.service';

const BEARER_PREFIX = 'bearer';
const BEARER_TOKEN_PARTS = 2;
const WHITESPACE_SEPARATOR = /\s+/;

export interface GraphQLContext {
  token?: string;
  userId?: string;
}

export type AuthContextUserLookup = Pick<AuthService, 'findPublicUserById'>;

export interface CreateContextOptions {
  jwtSecret?: string;
  authService?: AuthContextUserLookup;
}

export function extractBearerToken(authorizationHeader?: string): string | undefined {
  if (!authorizationHeader) {
    return undefined;
  }

  const trimmed = authorizationHeader.trim();
  if (trimmed.length === 0) {
    return undefined;
  }

  const parts = trimmed.split(WHITESPACE_SEPARATOR);
  if (parts.length !== BEARER_TOKEN_PARTS) {
    return undefined;
  }

  const [scheme, token] = parts;
  if (scheme.toLowerCase() !== BEARER_PREFIX || token.length === 0) {
    return undefined;
  }

  return token;
}

async function resolveAuthenticatedUserId(
  token: string | undefined,
  options: CreateContextOptions,
): Promise<string | undefined> {
  if (!token || !options.jwtSecret || !options.authService) {
    return undefined;
  }

  const payload = verifyAccessToken(token, options.jwtSecret);
  if (!payload) {
    return undefined;
  }

  const user = await options.authService.findPublicUserById(payload.sub);
  return user?.id;
}

export async function createContext(
  req: Request,
  options: CreateContextOptions = {},
): Promise<GraphQLContext> {
  const token = extractBearerToken(req.headers.authorization);
  const userId = await resolveAuthenticatedUserId(token, options);

  return { token, userId };
}
