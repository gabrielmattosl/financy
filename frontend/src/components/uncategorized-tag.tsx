// Sem equivalente no Figma: estado definido no DESIGN.md (Tag "Sem categoria")
import { Tag } from 'lucide-react';

import { cn } from '@/lib/utils';

interface UncategorizedTagProps {
  className?: string;
}

export function UncategorizedTag({ className }: UncategorizedTagProps) {
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 truncate rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600',
        className,
      )}
    >
      <Tag className="size-3.5 shrink-0" aria-hidden="true" />
      Sem categoria
    </span>
  );
}

interface UncategorizedIconProps {
  className?: string;
}

export function UncategorizedIcon({ className }: UncategorizedIconProps) {
  return (
    <div
      className={cn(
        'flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-100',
        className,
      )}
    >
      <Tag className="size-5 text-gray-500" aria-hidden="true" />
    </div>
  );
}
