import { z } from 'zod';
import {
  buildDescriptionTextSchema,
  buildTextSchema,
  normalizeText,
} from '../../lib/text-validation';

export { normalizeText };

export enum CategoryIcon {
  BRIEFCASE_BUSINESS = 'BRIEFCASE_BUSINESS',
  CAR_FRONT = 'CAR_FRONT',
  HEART_PULSE = 'HEART_PULSE',
  PIGGY_BANK = 'PIGGY_BANK',
  SHOPPING_CART = 'SHOPPING_CART',
  TICKET = 'TICKET',
  TOOL_CASE = 'TOOL_CASE',
  UTENSILS = 'UTENSILS',
  BAGGAGE_CLAIM = 'BAGGAGE_CLAIM',
  BOOK_OPEN = 'BOOK_OPEN',
  DUMBBELL = 'DUMBBELL',
  GIFT = 'GIFT',
  HOUSE = 'HOUSE',
  MAILBOX = 'MAILBOX',
  PAW_PRINT = 'PAW_PRINT',
  RECEIPT_TEXT = 'RECEIPT_TEXT',
}

export enum CategoryColor {
  BLUE = 'BLUE',
  PURPLE = 'PURPLE',
  PINK = 'PINK',
  RED = 'RED',
  ORANGE = 'ORANGE',
  YELLOW = 'YELLOW',
  GREEN = 'GREEN',
}

const TITLE_MAX_LENGTH = 40;
const DESCRIPTION_MAX_LENGTH = 120;

const TITLE_BORDER_MESSAGE = 'O título deve começar e terminar com letra ou número.';
const TITLE_CHAR_MESSAGE = 'Use apenas letras, números, espaços, pontos e hífens.';
const TITLE_LONG_MESSAGE = 'O título deve ter no máximo 40 caracteres.';
const DESCRIPTION_LONG_MESSAGE = 'A descrição deve ter no máximo 120 caracteres.';

const TITLE_BORDER_REGEX = /^[\p{L}\p{N}](?:.*[\p{L}\p{N}])?$/u;
const TITLE_ALLOWED_CHARS_REGEX = /^[\p{L}\p{N} .-]+$/u;

export function buildTitleKey(title: string): string {
  return normalizeText(title).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

const titleSchema = buildTextSchema({
  required: true,
  maxLength: TITLE_MAX_LENGTH,
  borderRegex: TITLE_BORDER_REGEX,
  allowedCharsRegex: TITLE_ALLOWED_CHARS_REGEX,
  borderMessage: TITLE_BORDER_MESSAGE,
  charMessage: TITLE_CHAR_MESSAGE,
  longMessage: TITLE_LONG_MESSAGE,
});

const descriptionSchema = buildDescriptionTextSchema({
  required: false,
  maxLength: DESCRIPTION_MAX_LENGTH,
  longMessage: DESCRIPTION_LONG_MESSAGE,
});

export const categoryInputSchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
  icon: z.enum(CategoryIcon),
  color: z.enum(CategoryColor),
});

export type CategoryInputData = z.infer<typeof categoryInputSchema>;
