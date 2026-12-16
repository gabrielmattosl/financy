import { z } from 'zod';

import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/lib/constants';

export const CATEGORY_TITLE_MAX_LENGTH = 40;
export const CATEGORY_DESCRIPTION_MAX_LENGTH = 120;

export const FIELD_REQUIRED_MESSAGE = 'Campo obrigatório.';
export const TITLE_BORDER_MESSAGE = 'O título deve começar e terminar com letra ou número.';
export const TITLE_CHAR_MESSAGE = 'Use apenas letras, números, espaços, pontos e hífens.';
export const TITLE_LONG_MESSAGE = 'O título deve ter no máximo 40 caracteres.';
export const DESCRIPTION_BORDER_MESSAGE =
  'A descrição deve começar com letra ou número e terminar com letra, número ou parêntese.';
export const DESCRIPTION_CHAR_MESSAGE =
  'Use apenas letras, números, espaços e os sinais . , - ( ) /';
export const DESCRIPTION_LONG_MESSAGE = 'A descrição deve ter no máximo 120 caracteres.';
export const PUNCTUATION_SEQUENCE_MESSAGE =
  'Revise a pontuação: sem sinais repetidos nem espaço antes de ponto ou vírgula.';

const TITLE_BORDER_REGEX = /^[\p{L}\p{N}](?:.*[\p{L}\p{N}])?$/u;
const TITLE_ALLOWED_CHARS_REGEX = /^[\p{L}\p{N} .-]+$/u;
const DESCRIPTION_BORDER_REGEX = /^[\p{L}\p{N}](?:.*[\p{L}\p{N})])?$/u;
const DESCRIPTION_ALLOWED_CHARS_REGEX = /^[\p{L}\p{N} .,\-()/]+$/u;
const INVALID_PUNCTUATION_SEQUENCE_REGEX = /([.,\-()/])\1| [.,)]|\( |[.,][.,\-()/]/;

export interface TextSchemaConfig {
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

function normalizeNullableText(value: string | null | undefined): string | null {
  if (value === undefined || value === null) {
    return null;
  }

  const normalized = normalizeText(value);
  return normalized.length === 0 ? null : normalized;
}

export function buildTextSchema(
  config: TextSchemaConfig & { required: true },
): z.ZodType<string, string>;
export function buildTextSchema(
  config: TextSchemaConfig & { required: false },
): z.ZodType<string | null, string | null | undefined>;
export function buildTextSchema(
  config: TextSchemaConfig,
): z.ZodType<string | null, string | null | undefined> {
  const baseSchema = config.required ? z.string() : z.string().nullish();

  return baseSchema.transform(normalizeNullableText).superRefine((normalized, ctx) => {
    if (normalized === null) {
      if (config.required) {
        ctx.addIssue({ code: 'custom', message: FIELD_REQUIRED_MESSAGE });
      }
      return;
    }

    validateNormalizedText(normalized, config, ctx);
  });
}

export function buildDescriptionTextSchema(options: {
  required: true;
  maxLength: number;
  longMessage: string;
}): z.ZodType<string, string>;
export function buildDescriptionTextSchema(options: {
  required: false;
  maxLength: number;
  longMessage: string;
}): z.ZodType<string | null, string | null | undefined>;
export function buildDescriptionTextSchema(options: {
  required: boolean;
  maxLength: number;
  longMessage: string;
}): z.ZodType<string | null, string | null | undefined> {
  const config = {
    maxLength: options.maxLength,
    borderRegex: DESCRIPTION_BORDER_REGEX,
    allowedCharsRegex: DESCRIPTION_ALLOWED_CHARS_REGEX,
    borderMessage: DESCRIPTION_BORDER_MESSAGE,
    charMessage: DESCRIPTION_CHAR_MESSAGE,
    longMessage: options.longMessage,
  };

  if (options.required) {
    return buildTextSchema({ ...config, required: true });
  }

  return buildTextSchema({ ...config, required: false });
}

const categoryTitleSchema = buildTextSchema({
  required: true,
  maxLength: CATEGORY_TITLE_MAX_LENGTH,
  borderRegex: TITLE_BORDER_REGEX,
  allowedCharsRegex: TITLE_ALLOWED_CHARS_REGEX,
  borderMessage: TITLE_BORDER_MESSAGE,
  charMessage: TITLE_CHAR_MESSAGE,
  longMessage: TITLE_LONG_MESSAGE,
});

const categoryDescriptionSchema = buildDescriptionTextSchema({
  required: false,
  maxLength: CATEGORY_DESCRIPTION_MAX_LENGTH,
  longMessage: DESCRIPTION_LONG_MESSAGE,
});

export const categoryFormSchema = z.object({
  title: categoryTitleSchema,
  description: categoryDescriptionSchema,
  icon: z.enum(CATEGORY_ICONS),
  color: z.enum(CATEGORY_COLORS),
});

export type CategoryFormData = z.infer<typeof categoryFormSchema>;
