import { z } from 'zod';

const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 80;
const EMAIL_MAX_LENGTH = 254;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 72;
const PASSWORD_MAX_BYTES = 72;

const FIELD_REQUIRED_MESSAGE = 'Campo obrigatório.';
const SHORT_NAME_MESSAGE = 'Informe seu nome completo.';
const LONG_NAME_MESSAGE = 'O nome deve ter no máximo 80 caracteres.';
const INVALID_EMAIL_MESSAGE = 'Informe um e-mail válido.';
const SHORT_PASSWORD_MESSAGE = 'A senha deve ter no mínimo 8 caracteres.';
const LONG_PASSWORD_MESSAGE = 'A senha é longa demais.';

const emailFormatSchema = z.email();
const textEncoder = new TextEncoder();

function exceedsPasswordLimit(password: string): boolean {
  return (
    password.length > PASSWORD_MAX_LENGTH ||
    textEncoder.encode(password).length > PASSWORD_MAX_BYTES
  );
}

function buildPasswordSchema(requireMinLength: boolean): z.ZodString {
  return z.string().superRefine((val, ctx) => {
    if (val.length === 0) {
      ctx.addIssue({ code: 'custom', message: FIELD_REQUIRED_MESSAGE });
      return;
    }

    if (requireMinLength && val.length < PASSWORD_MIN_LENGTH) {
      ctx.addIssue({ code: 'custom', message: SHORT_PASSWORD_MESSAGE });
      return;
    }

    if (exceedsPasswordLimit(val)) {
      ctx.addIssue({ code: 'custom', message: LONG_PASSWORD_MESSAGE });
    }
  });
}

const nameSchema = z
  .string()
  .transform((val) => val.trim())
  .superRefine((val, ctx) => {
    if (val.length === 0) {
      ctx.addIssue({ code: 'custom', message: FIELD_REQUIRED_MESSAGE });
      return;
    }

    if (val.length < NAME_MIN_LENGTH) {
      ctx.addIssue({ code: 'custom', message: SHORT_NAME_MESSAGE });
      return;
    }

    if (val.length > NAME_MAX_LENGTH) {
      ctx.addIssue({ code: 'custom', message: LONG_NAME_MESSAGE });
    }
  });

const emailSchema = z
  .string()
  .transform((val) => val.trim().toLowerCase())
  .superRefine((val, ctx) => {
    if (val.length === 0) {
      ctx.addIssue({ code: 'custom', message: FIELD_REQUIRED_MESSAGE });
      return;
    }

    if (val.length > EMAIL_MAX_LENGTH || !emailFormatSchema.safeParse(val).success) {
      ctx.addIssue({ code: 'custom', message: INVALID_EMAIL_MESSAGE });
    }
  });

export const signUpSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: buildPasswordSchema(true),
});

export const signInSchema = z.object({
  email: emailSchema,
  password: buildPasswordSchema(false),
  remember: z.boolean(),
});

export const profileFormSchema = z.object({
  name: nameSchema,
});

export type SignUpFormData = z.infer<typeof signUpSchema>;
export type SignInFormData = z.infer<typeof signInSchema>;
export type ProfileFormData = z.infer<typeof profileFormSchema>;
