import { z } from 'zod';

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

const FIELD_REQUIRED_MESSAGE = 'Campo obrigatório.';
const TITLE_BORDER_MESSAGE = 'O título deve começar e terminar com letra ou número.';
const TITLE_CHAR_MESSAGE = 'Use apenas letras, números, espaços, pontos e hífens.';
const TITLE_LONG_MESSAGE = 'O título deve ter no máximo 40 caracteres.';
const DESCRIPTION_BORDER_MESSAGE =
  'A descrição deve começar com letra ou número e terminar com letra, número ou parêntese.';
const DESCRIPTION_CHAR_MESSAGE = 'Use apenas letras, números, espaços e os sinais . , - ( ) /';
const DESCRIPTION_LONG_MESSAGE = 'A descrição deve ter no máximo 120 caracteres.';
const PUNCTUATION_SEQUENCE_MESSAGE =
  'Revise a pontuação: sem sinais repetidos nem espaço antes de ponto ou vírgula.';

const TITLE_BORDER_REGEX = /^[\p{L}\p{N}](?:.*[\p{L}\p{N}])?$/u;
const DESCRIPTION_BORDER_REGEX = /^[\p{L}\p{N}](?:.*[\p{L}\p{N})])?$/u;
const TITLE_ALLOWED_CHARS_REGEX = /^[\p{L}\p{N} .-]+$/u;
const DESCRIPTION_ALLOWED_CHARS_REGEX = /^[\p{L}\p{N} .,\-()/]+$/u;
const INVALID_PUNCTUATION_SEQUENCE_REGEX = /([.,\-()/])\1| [.,)]|\( |[.,][.,\-()/]/;

interface TextSchemaConfig {
  required: boolean;
  maxLength: number;
  borderRegex: RegExp;
  allowedCharsRegex: RegExp;
  borderMessage: string;
  charMessage: string;
  longMessage: string;
}

export function normalizeText(value: string): string {
  return value.normalize('NFC').trim().replace(/\s+/g, ' ');
}

export function buildTitleKey(title: string): string {
  return normalizeText(title)
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '');
}

function validateNormalizedText(
  normalized: string,
  config: TextSchemaConfig,
  ctx: z.RefinementCtx,
): void {
  if (!config.borderRegex.test(normalized)) {
    ctx.addIssue({ code: 'custom', message: config.borderMessage });
    return;
  }

  if (!config.allowedCharsRegex.test(normalized)) {
    ctx.addIssue({ code: 'custom', message: config.charMessage });
    return;
  }

  if (INVALID_PUNCTUATION_SEQUENCE_REGEX.test(normalized)) {
    ctx.addIssue({ code: 'custom', message: PUNCTUATION_SEQUENCE_MESSAGE });
    return;
  }

  if (normalized.length > config.maxLength) {
    ctx.addIssue({ code: 'custom', message: config.longMessage });
  }
}

function buildTextSchema(config: TextSchemaConfig & { required: true }): z.ZodType<string>;
function buildTextSchema(config: TextSchemaConfig & { required: false }): z.ZodType<string | null>;
function buildTextSchema(config: TextSchemaConfig): z.ZodType<string | null> {
  const baseSchema = config.required ? z.string() : z.string().nullish();

  return baseSchema
    .transform((value) => {
      if (value === undefined || value === null) {
        return null;
      }

      const normalized = normalizeText(value);
      if (normalized.length === 0) {
        return null;
      }

      return normalized;
    })
    .superRefine((normalized, ctx) => {
      if (normalized === null) {
        if (config.required) {
          ctx.addIssue({ code: 'custom', message: FIELD_REQUIRED_MESSAGE });
        }
        return;
      }

      validateNormalizedText(normalized, config, ctx);
    });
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

const descriptionSchema = buildTextSchema({
  required: false,
  maxLength: DESCRIPTION_MAX_LENGTH,
  borderRegex: DESCRIPTION_BORDER_REGEX,
  allowedCharsRegex: DESCRIPTION_ALLOWED_CHARS_REGEX,
  borderMessage: DESCRIPTION_BORDER_MESSAGE,
  charMessage: DESCRIPTION_CHAR_MESSAGE,
  longMessage: DESCRIPTION_LONG_MESSAGE,
});

export const categoryInputSchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
  icon: z.enum(CategoryIcon),
  color: z.enum(CategoryColor),
});

export type CategoryInputData = z.infer<typeof categoryInputSchema>;
