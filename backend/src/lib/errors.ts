import { GraphQLError } from 'graphql';

export const ERROR_CODES = {
  UNAUTHENTICATED: 'UNAUTHENTICATED',
  VALIDATION: 'VALIDATION',
  EMAIL_TAKEN: 'EMAIL_TAKEN',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  NOT_FOUND: 'NOT_FOUND',
  CATEGORY_DUPLICATE: 'CATEGORY_DUPLICATE',
  INTERNAL: 'INTERNAL',
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export interface ValidationFieldError {
  field: string;
  message: string;
}

export const INTERNAL_ERROR_MESSAGE = 'Não foi possível completar a ação. Tente novamente.';
export const INVALID_QUERY_MESSAGE = 'Consulta inválida.';
export const NOT_FOUND_MESSAGE = 'Registro não encontrado.';

export class AppError extends GraphQLError {
  public readonly code: ErrorCode;
  public readonly fields?: ValidationFieldError[];

  constructor(code: ErrorCode, message: string, fields?: ValidationFieldError[]) {
    super(message, {
      extensions: fields ? { code, fields } : { code },
    });
    this.name = 'AppError';
    this.code = code;
    this.fields = fields;
  }
}
