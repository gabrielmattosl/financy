import { z } from 'zod';
import {
  INVALID_DATE_MESSAGE,
  isValidCivilDate,
  MAX_CIVIL_YEAR,
  MIN_CIVIL_YEAR,
} from '../../lib/dates';
import { buildDescriptionTextSchema, FIELD_REQUIRED_MESSAGE } from '../../lib/text-validation';

export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

const DESCRIPTION_MAX_LENGTH = 100;
const SEARCH_MAX_LENGTH = 100;
const MIN_AMOUNT_CENTS = 1;
const MAX_AMOUNT_CENTS = 2_000_000_000;
const MIN_MONTH = 1;
const MAX_MONTH = 12;
export const TRANSACTION_PAGE_SIZE = 10;

const DESCRIPTION_LONG_MESSAGE = 'A descrição deve ter no máximo 100 caracteres.';
const SEARCH_LONG_MESSAGE = 'A busca deve ter no máximo 100 caracteres.';
const AMOUNT_MIN_MESSAGE = 'Informe um valor maior que zero.';
const AMOUNT_MAX_MESSAGE = 'O valor deve ser no máximo R$ 20.000.000,00.';
const INVALID_PAGE_MESSAGE = 'A página deve ser maior ou igual a 1.';
const INVALID_MONTH_MESSAGE = 'Informe um mês válido.';
const INVALID_YEAR_MESSAGE = 'Informe um ano válido.';
const PERIOD_PAIR_MESSAGE = 'Informe mês e ano juntos.';
const UNCATEGORIZED_CONFLICT_MESSAGE =
  'Não combine "Sem categoria" com uma categoria específica.';

const transactionDescriptionSchema = buildDescriptionTextSchema({
  required: true,
  maxLength: DESCRIPTION_MAX_LENGTH,
  longMessage: DESCRIPTION_LONG_MESSAGE,
});

export const transactionInputSchema = z.object({
  description: transactionDescriptionSchema,
  amountCents: z
    .number()
    .min(MIN_AMOUNT_CENTS, AMOUNT_MIN_MESSAGE)
    .max(MAX_AMOUNT_CENTS, AMOUNT_MAX_MESSAGE),
  type: z.enum(TransactionType),
  date: z.string().refine(isValidCivilDate, INVALID_DATE_MESSAGE),
  categoryId: z.string().trim().min(1, FIELD_REQUIRED_MESSAGE),
});

export type TransactionInputData = z.infer<typeof transactionInputSchema>;

function toOptionalTrimmedString(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

export const transactionPageArgSchema = z.number().int().min(1, INVALID_PAGE_MESSAGE);

const transactionFilterObjectSchema = z
  .object({
    search: z
      .string()
      .nullish()
      .transform(toOptionalTrimmedString)
      .refine((v) => v === undefined || v.length <= SEARCH_MAX_LENGTH, SEARCH_LONG_MESSAGE),
    type: z
      .enum(TransactionType)
      .nullish()
      .transform((v) => v ?? undefined),
    categoryId: z.string().nullish().transform(toOptionalTrimmedString),
    uncategorized: z
      .boolean()
      .nullish()
      .transform((v) => v ?? undefined),
    month: z
      .number()
      .int()
      .min(MIN_MONTH, INVALID_MONTH_MESSAGE)
      .max(MAX_MONTH, INVALID_MONTH_MESSAGE)
      .nullish()
      .transform((v) => v ?? undefined),
    year: z
      .number()
      .int()
      .min(MIN_CIVIL_YEAR, INVALID_YEAR_MESSAGE)
      .max(MAX_CIVIL_YEAR, INVALID_YEAR_MESSAGE)
      .nullish()
      .transform((v) => v ?? undefined),
  })
  .superRefine((data, ctx) => {
    if (data.uncategorized === true && data.categoryId !== undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['categoryId'],
        message: UNCATEGORIZED_CONFLICT_MESSAGE,
      });
    }

    const hasMonth = data.month !== undefined;
    const hasYear = data.year !== undefined;
    if (hasMonth !== hasYear) {
      ctx.addIssue({
        code: 'custom',
        path: [hasMonth ? 'year' : 'month'],
        message: PERIOD_PAIR_MESSAGE,
      });
    }
  });

export type TransactionFilterData = z.infer<typeof transactionFilterObjectSchema>;

const EMPTY_TRANSACTION_FILTER: TransactionFilterData = {
  search: undefined,
  type: undefined,
  categoryId: undefined,
  uncategorized: undefined,
  month: undefined,
  year: undefined,
};

export const transactionFilterSchema = transactionFilterObjectSchema
  .optional()
  .transform((value): TransactionFilterData => value ?? EMPTY_TRANSACTION_FILTER);
