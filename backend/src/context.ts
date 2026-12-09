import { type Request } from 'express';

const BEARER_PREFIX = 'bearer';
const BEARER_TOKEN_PARTS = 2;
const WHITESPACE_SEPARATOR = /\s+/;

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

export function createContext(req: Request): GraphQLContext {
  return {
    token: extractBearerToken(req.headers.authorization),
    userId: undefined,
  };
}
