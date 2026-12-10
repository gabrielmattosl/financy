import { type z } from 'zod';
import { AppError, ERROR_CODES, type ValidationFieldError } from './errors';

export const VALIDATION_ERROR_MESSAGE = 'Dados inválidos.';
const DEFAULT_ISSUE_FIELD = 'input';

function mapIssueToFieldError(issue: z.core.$ZodIssue): ValidationFieldError {
  const field = issue.path.length > 0 ? issue.path.join('.') : DEFAULT_ISSUE_FIELD;
  return { field, message: issue.message };
}

export function zodErrorToAppError(error: z.ZodError): AppError {
  const fields = error.issues.map(mapIssueToFieldError);
  return new AppError(ERROR_CODES.VALIDATION, VALIDATION_ERROR_MESSAGE, fields);
}

export function parseOrThrowValidation<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw zodErrorToAppError(result.error);
  }

  return result.data;
}
