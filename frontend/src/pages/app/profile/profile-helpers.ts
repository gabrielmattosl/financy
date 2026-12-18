import { z } from 'zod';

import { nameSchema } from '@/lib/auth-validation';

export const profileFormSchema = z.object({
  name: nameSchema,
});

export type ProfileFormData = z.infer<typeof profileFormSchema>;

export function hasNameChanged(current: string, typed: string): boolean {
  return typed.trim() !== current.trim();
}
