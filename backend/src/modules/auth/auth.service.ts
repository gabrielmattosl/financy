import { Prisma, type PrismaClient } from '@prisma/client';
import { AppError, ERROR_CODES } from '../../lib/errors';
import { type JwtSignOptions, signAccessToken } from '../../lib/jwt';
import { logger } from '../../lib/logger';
import { hashPassword, verifyAgainstDummyHash, verifyPassword } from '../../lib/password';
import { type LoginInputData, type RegisterInputData } from './auth.schemas';
import { type AuthPayload, type User } from './auth.types';

const EMAIL_TAKEN_MESSAGE = 'Este e-mail já está cadastrado.';
const INVALID_CREDENTIALS_MESSAGE = 'E-mail ou senha inválidos.';
const PRISMA_UNIQUE_VIOLATION_CODE = 'P2002';

interface PublicUserRecord {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}

function toPublicUser(record: PublicUserRecord): User {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    createdAt: record.createdAt.toISOString(),
  };
}

function maskEmail(email: string): string {
  const atIndex = email.indexOf('@');
  if (atIndex <= 0) {
    return '***';
  }

  const localPart = email.slice(0, atIndex);
  const domainPart = email.slice(atIndex + 1);
  const maskedLocal = localPart.length > 1 ? `${localPart[0]}***` : '***';
  const lastDot = domainPart.lastIndexOf('.');
  const maskedDomain = lastDot > 0 ? `***${domainPart.slice(lastDot)}` : '***';

  return `${maskedLocal}@${maskedDomain}`;
}

function isPrismaUniqueViolation(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === PRISMA_UNIQUE_VIOLATION_CODE
  );
}

export class AuthService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly jwtOptions: JwtSignOptions,
  ) {}

  async register(input: RegisterInputData): Promise<AuthPayload> {
    const existing = await this.prisma.user.findUnique({
      where: { email: input.email },
      select: { id: true },
    });

    if (existing) {
      throw new AppError(ERROR_CODES.EMAIL_TAKEN, EMAIL_TAKEN_MESSAGE);
    }

    const passwordHash = await hashPassword(input.password);

    let createdUser: PublicUserRecord;
    try {
      createdUser = await this.prisma.user.create({
        data: {
          name: input.name,
          email: input.email,
          passwordHash,
        },
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
        },
      });
    } catch (error) {
      if (isPrismaUniqueViolation(error)) {
        throw new AppError(ERROR_CODES.EMAIL_TAKEN, EMAIL_TAKEN_MESSAGE);
      }

      throw error;
    }

    const token = signAccessToken(createdUser.id, this.jwtOptions);
    return {
      token,
      user: toPublicUser(createdUser),
    };
  }

  async login(input: LoginInputData): Promise<AuthPayload> {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        createdAt: true,
      },
    });

    if (!user) {
      await verifyAgainstDummyHash(input.password);
      logger.warn('auth.login_failed', { emailMasked: maskEmail(input.email) });
      throw new AppError(ERROR_CODES.INVALID_CREDENTIALS, INVALID_CREDENTIALS_MESSAGE);
    }

    const isValid = await verifyPassword(input.password, user.passwordHash);
    if (!isValid) {
      logger.warn('auth.login_failed', { emailMasked: maskEmail(input.email) });
      throw new AppError(ERROR_CODES.INVALID_CREDENTIALS, INVALID_CREDENTIALS_MESSAGE);
    }

    const token = signAccessToken(user.id, this.jwtOptions);
    return {
      token,
      user: toPublicUser(user),
    };
  }
}
