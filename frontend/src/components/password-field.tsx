// Figma: Style Guide › Input (campo de senha com mostrar/ocultar)
import { Eye, EyeClosed, Lock } from 'lucide-react';
import { useState } from 'react';

import { FormField, type FormFieldProps } from '@/components/form-field';

type PasswordFieldProps = Omit<FormFieldProps, 'icon' | 'type' | 'rightElement'>;

export function PasswordField(props: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <FormField
      {...props}
      icon={Lock}
      type={isVisible ? 'text' : 'password'}
      rightElement={
        <button
          type="button"
          onClick={() => setIsVisible((prev) => !prev)}
          aria-label={isVisible ? 'Ocultar senha' : 'Mostrar senha'}
          className="absolute top-1/2 right-3 -translate-y-1/2 rounded-sm p-1 text-gray-700 transition-colors hover:text-gray-800 focus-visible:ring-2 focus-visible:ring-brand-base focus-visible:outline-none"
        >
          {isVisible ? (
            <Eye className="size-4" aria-hidden="true" />
          ) : (
            <EyeClosed className="size-4" aria-hidden="true" />
          )}
        </button>
      }
    />
  );
}
