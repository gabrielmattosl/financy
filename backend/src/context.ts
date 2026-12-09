import { type Request } from 'express';

const BEARER_PREFIX = 'bearer';

export interface GraphQLContext {
  token?: string;
  userId?: string;
}

export function extractBearerToken(authorizationHeader?: string): string | undefined {
  if (!authorizationHeader) {
    return undefined;
  }

  const trimmed = authorizationHeader.trim();
  if (trimmed.length === 0) {
    return undefined;
  }

  const parts = trimmed.split(/\s+/);
  if (parts.length !== 2) {
    return undefined;
  }

  const [scheme, token] = parts;
  if (scheme.toLowerCase() !== BEARER_PREFIX || token.length === 0) {
    return undefined;
  }

  return token;
}

export function createContext(req: Request): GraphQLContext {
  const token = extractBearerToken(req.headers.authorization);

  return {
    token,
    userId: undefined,
  };
}
