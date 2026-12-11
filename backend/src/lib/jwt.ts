import jwt, { type SignOptions } from 'jsonwebtoken';

export const JWT_ALGORITHM = 'HS256' as const;

export interface JwtSignOptions {
  secret: string;
  expiresIn: string;
}

export interface VerifiedTokenPayload {
  sub: string;
}

export function signAccessToken(userId: string, options: JwtSignOptions): string {
  return jwt.sign({}, options.secret, {
    algorithm: JWT_ALGORITHM,
    subject: userId,
    expiresIn: options.expiresIn as SignOptions['expiresIn'],
  });
}

export function verifyAccessToken(token: string, secret: string): VerifiedTokenPayload | null {
  try {
    const decoded = jwt.verify(token, secret, {
      algorithms: [JWT_ALGORITHM],
    });

    if (
      typeof decoded === 'string' ||
      typeof decoded.sub !== 'string' ||
      decoded.sub.length === 0
    ) {
      return null;
    }

    return { sub: decoded.sub };
  } catch {
    return null;
  }
}
