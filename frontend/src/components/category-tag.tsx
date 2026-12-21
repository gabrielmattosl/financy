// Figma: Style Guide › Tag
import type { CategoryColor } from '@/graphql/types';
import { CATEGORY_COLOR_MAP } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface CategoryTagProps {
  title: string;
  color: CategoryColor;
  className?: string;
}

export function CategoryTag({ title, color, className }: CategoryTagProps) {
  const colorClasses = CATEGORY_COLOR_MAP[color];

  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center truncate rounded-full px-3 py-1 text-sm font-medium',
        colorClasses.light,
        colorClasses.dark,
        className,
      )}
    >
      {title}
    </span>
  );
}
