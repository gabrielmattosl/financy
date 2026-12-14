import { z } from 'zod';
import { MAX_CIVIL_YEAR, MAX_MONTH, MIN_CIVIL_YEAR, MIN_MONTH } from './dates';

export const INVALID_MONTH_MESSAGE = 'Informe um mês válido.';
export const INVALID_YEAR_MESSAGE = 'Informe um ano válido.';

export const monthSchema = z
  .number()
  .int(INVALID_MONTH_MESSAGE)
  .min(MIN_MONTH, INVALID_MONTH_MESSAGE)
  .max(MAX_MONTH, INVALID_MONTH_MESSAGE);

export const yearSchema = z
  .number()
  .int(INVALID_YEAR_MESSAGE)
  .min(MIN_CIVIL_YEAR, INVALID_YEAR_MESSAGE)
  .max(MAX_CIVIL_YEAR, INVALID_YEAR_MESSAGE);
