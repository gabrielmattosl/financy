import { type z } from 'zod';
import { AppError, ERROR_CODES, type ValidationFieldError } from './errors';

export const VALIDATION_ERROR_MESSAGE = 'Dados inválidos.';

export function zodErrorToAppError(error: z.ZodError): AppError {
  const fields: ValidationFieldError[] = error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join('.') : 'input',
    message: issue.message,
  }));

  return new AppError(ERROR_CODES.VALIDATION, VALIDATION_ERROR_MESSAGE, fields);
}

export function parseOrThrowValidation<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw zodErrorToAppError(result.error);
  }

  return result.data;
}
