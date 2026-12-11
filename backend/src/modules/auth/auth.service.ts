import { Prisma, type PrismaClient } from '@prisma/client';
import { throwUnauthenticated } from '../../lib/auth-guard';
import { AppError, ERROR_CODES } from '../../lib/errors';
import { type JwtSignOptions, signAccessToken } from '../../lib/jwt';
import { logger } from '../../lib/logger';
import { hashPassword, verifyAgainstDummyHash, verifyPassword } from '../../lib/password';
import { type LoginInputData, type RegisterInputData } from './auth.schemas';
import { type AuthPayload, type User } from './auth.types';

const EMAIL_TAKEN_MESSAGE = 'Este e-mail já está cadastrado.';
const INVALID_CREDENTIALS_MESSAGE = 'E-mail ou senha inválidos.';
const AUTH_LOGIN_FAILED_EVENT = 'auth.login_failed' as const;
const PRISMA_UNIQUE_VIOLATION_CODE = 'P2002';
const PRISMA_RECORD_NOT_FOUND_CODE = 'P2025';
const MASK_TOKEN = '***';

const PUBLIC_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
} as const;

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
    return MASK_TOKEN;
  }

  const localPart = email.slice(0, atIndex);
  const domainPart = email.slice(atIndex + 1);
  const maskedLocal = localPart.length > 1 ? `${localPart[0]}${MASK_TOKEN}` : MASK_TOKEN;
  const lastDot = domainPart.lastIndexOf('.');
  const maskedDomain = lastDot > 0 ? `${MASK_TOKEN}${domainPart.slice(lastDot)}` : MASK_TOKEN;

  return `${maskedLocal}@${maskedDomain}`;
}

function isPrismaUniqueViolation(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === PRISMA_UNIQUE_VIOLATION_CODE
  );
}

function isPrismaRecordNotFound(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === PRISMA_RECORD_NOT_FOUND_CODE
  );
}

function failLogin(email: string): never {
  logger.warn(AUTH_LOGIN_FAILED_EVENT, { emailMasked: maskEmail(email) });
  throw new AppError(ERROR_CODES.INVALID_CREDENTIALS, INVALID_CREDENTIALS_MESSAGE);
}

export class AuthService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly jwtOptions: JwtSignOptions,
  ) {}

  private buildAuthPayload(record: PublicUserRecord): AuthPayload {
    return {
      token: signAccessToken(record.id, this.jwtOptions),
      user: toPublicUser(record),
    };
  }

  private async createUserRecord(
    input: RegisterInputData,
    passwordHash: string,
  ): Promise<PublicUserRecord> {
    try {
      return await this.prisma.user.create({
        data: {
          name: input.name,
          email: input.email,
          passwordHash,
        },
        select: PUBLIC_USER_SELECT,
      });
    } catch (error) {
      if (isPrismaUniqueViolation(error)) {
        throw new AppError(ERROR_CODES.EMAIL_TAKEN, EMAIL_TAKEN_MESSAGE);
      }

      throw error;
    }
  }

  async register(input: RegisterInputData): Promise<AuthPayload> {
    const existing = await this.prisma.user.findUnique({
      where: { email: input.email },
      select: { id: true },
    });

    if (existing) {
      throw new AppError(ERROR_CODES.EMAIL_TAKEN, EMAIL_TAKEN_MESSAGE);
    }

    const passwordHash = await hashPassword(input.password);
    const createdUser = await this.createUserRecord(input, passwordHash);
    return this.buildAuthPayload(createdUser);
  }

  async login(input: LoginInputData): Promise<AuthPayload> {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email },
      select: {
        ...PUBLIC_USER_SELECT,
        passwordHash: true,
      },
    });

    if (!user) {
      await verifyAgainstDummyHash(input.password);
      failLogin(input.email);
    }

    const isValid = await verifyPassword(input.password, user.passwordHash);
    if (!isValid) {
      failLogin(input.email);
    }

    return this.buildAuthPayload(user);
  }

  async findPublicUserById(userId: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: PUBLIC_USER_SELECT,
    });

    if (!user) {
      return null;
    }

    return toPublicUser(user);
  }

  async getMe(userId: string): Promise<User> {
    const user = await this.findPublicUserById(userId);
    if (!user) {
      throwUnauthenticated();
    }

    return user;
  }

  async updateProfile(userId: string, name: string): Promise<User> {
    try {
      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: { name },
        select: PUBLIC_USER_SELECT,
      });

      return toPublicUser(updatedUser);
    } catch (error) {
      if (isPrismaRecordNotFound(error)) {
        throwUnauthenticated();
      }

      throw error;
    }
  }
}
