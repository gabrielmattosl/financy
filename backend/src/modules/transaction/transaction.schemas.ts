import { z } from 'zod';
import { INVALID_DATE_MESSAGE, isValidCivilDate } from '../../lib/dates';
import { buildDescriptionTextSchema, FIELD_REQUIRED_MESSAGE } from '../../lib/text-validation';

export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

const DESCRIPTION_MAX_LENGTH = 100;
const MIN_AMOUNT_CENTS = 1;
const MAX_AMOUNT_CENTS = 2_000_000_000;

const DESCRIPTION_LONG_MESSAGE = 'A descrição deve ter no máximo 100 caracteres.';
const AMOUNT_MIN_MESSAGE = 'Informe um valor maior que zero.';
const AMOUNT_MAX_MESSAGE = 'O valor deve ser no máximo R$ 20.000.000,00.';
const AMOUNT_INTEGER_MESSAGE = 'Informe um valor inteiro em centavos.';

const transactionDescriptionSchema = buildDescriptionTextSchema({
  required: true,
  maxLength: DESCRIPTION_MAX_LENGTH,
  longMessage: DESCRIPTION_LONG_MESSAGE,
});

export const transactionInputSchema = z.object({
  description: transactionDescriptionSchema,
  amountCents: z
    .number()
    .int(AMOUNT_INTEGER_MESSAGE)
    .min(MIN_AMOUNT_CENTS, AMOUNT_MIN_MESSAGE)
    .max(MAX_AMOUNT_CENTS, AMOUNT_MAX_MESSAGE),
  type: z.enum(TransactionType),
  date: z.string().refine(isValidCivilDate, INVALID_DATE_MESSAGE),
  categoryId: z.string().trim().min(1, FIELD_REQUIRED_MESSAGE),
});

export type TransactionInputData = z.infer<typeof transactionInputSchema>;
