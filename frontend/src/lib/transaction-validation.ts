import { z } from 'zod';

import type { TransactionType } from '@/graphql/types';

import { MAX_AMOUNT_CENTS, MIN_AMOUNT_CENTS } from './amount-input';
import { INVALID_DATE_MESSAGE, isValidCivilDate } from './dates';
import { buildDescriptionTextSchema } from './text-validation';

export const TRANSACTION_DESCRIPTION_MAX_LENGTH = 100;
export const TRANSACTION_DESCRIPTION_LONG_MESSAGE =
  'A descrição deve ter no máximo 100 caracteres.';
export const AMOUNT_MIN_MESSAGE = 'Informe um valor maior que zero.';
export const AMOUNT_MAX_MESSAGE = 'O valor deve ser no máximo R$ 20.000.000,00.';
export const CATEGORY_REQUIRED_MESSAGE = 'Escolha uma categoria.';

export const TRANSACTION_TYPES: readonly [TransactionType, ...TransactionType[]] = [
  'EXPENSE',
  'INCOME',
];

const transactionDescriptionSchema = buildDescriptionTextSchema({
  required: true,
  maxLength: TRANSACTION_DESCRIPTION_MAX_LENGTH,
  longMessage: TRANSACTION_DESCRIPTION_LONG_MESSAGE,
});

export const transactionFormSchema = z.object({
  type: z.enum(TRANSACTION_TYPES),
  description: transactionDescriptionSchema,
  date: z.string().refine(isValidCivilDate, INVALID_DATE_MESSAGE),
  amountCents: z
    .number()
    .int()
    .min(MIN_AMOUNT_CENTS, AMOUNT_MIN_MESSAGE)
    .max(MAX_AMOUNT_CENTS, AMOUNT_MAX_MESSAGE),
  categoryId: z.string().trim().min(1, CATEGORY_REQUIRED_MESSAGE),
});

export type TransactionFormData = z.infer<typeof transactionFormSchema>;
