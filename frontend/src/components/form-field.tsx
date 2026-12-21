// Figma: Style Guide › Input
import type { LucideIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export interface FormFieldProps extends ComponentProps<'input'> {
  id: string;
  label: string;
  icon: LucideIcon;
  error?: string;
  hint?: string;
  rightElement?: ReactNode;
}

export function FormField({
  id,
  label,
  icon: Icon,
  error,
  hint,
  rightElement,
  className,
  ...inputProps
}: FormFieldProps) {
  const hasError = Boolean(error);

  return (
    <div className="flex flex-col gap-2">
      <Label
        htmlFor={id}
        className={cn('text-sm font-medium text-gray-700', hasError && 'text-danger')}
      >
        {label}
      </Label>
      <div className="relative">
        <Icon
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-400',
            hasError && 'text-danger',
          )}
        />
        <Input
          id={id}
          aria-invalid={hasError}
          className={cn(
            'pl-10',
            Boolean(rightElement) && 'pr-10',
            hasError && 'border-danger focus-visible:border-danger focus-visible:ring-danger/20',
            className,
          )}
          {...inputProps}
        />
        {rightElement}
      </div>
      {hasError ? (
        <p role="alert" className="text-danger text-xs">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-gray-500">{hint}</p>
      )}
    </div>
  );
}
