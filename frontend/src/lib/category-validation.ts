import { z } from 'zod';

import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/lib/constants';
import { buildDescriptionTextSchema, buildTextSchema } from '@/lib/text-validation';

export const CATEGORY_TITLE_MAX_LENGTH = 40;
export const CATEGORY_DESCRIPTION_MAX_LENGTH = 120;

export const TITLE_BORDER_MESSAGE = 'O título deve começar e terminar com letra ou número.';
export const TITLE_CHAR_MESSAGE = 'Use apenas letras, números, espaços, pontos e hífens.';
export const TITLE_LONG_MESSAGE = 'O título deve ter no máximo 40 caracteres.';
export const DESCRIPTION_LONG_MESSAGE = 'A descrição deve ter no máximo 120 caracteres.';

const TITLE_BORDER_REGEX = /^[\p{L}\p{N}](?:.*[\p{L}\p{N}])?$/u;
const TITLE_ALLOWED_CHARS_REGEX = /^[\p{L}\p{N} .-]+$/u;

export const categoryTitleSchema = buildTextSchema({
  required: true,
  maxLength: CATEGORY_TITLE_MAX_LENGTH,
  borderRegex: TITLE_BORDER_REGEX,
  allowedCharsRegex: TITLE_ALLOWED_CHARS_REGEX,
  borderMessage: TITLE_BORDER_MESSAGE,
  charMessage: TITLE_CHAR_MESSAGE,
  longMessage: TITLE_LONG_MESSAGE,
});

export const categoryDescriptionSchema = buildDescriptionTextSchema({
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
