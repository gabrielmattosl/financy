// Figma: Style Guide › ícone de categoria
import type { CategoryColor, CategoryIcon as CategoryIconName } from '@/graphql/types';
import { CATEGORY_COLOR_MAP, CATEGORY_ICON_MAP } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface CategoryIconProps {
  icon: CategoryIconName;
  color: CategoryColor;
  className?: string;
}

export function CategoryIcon({ icon, color, className }: CategoryIconProps) {
  const Icon = CATEGORY_ICON_MAP[icon];
  const colorClasses = CATEGORY_COLOR_MAP[color];

  return (
    <div
      className={cn(
        'flex size-10 shrink-0 items-center justify-center rounded-full',
        colorClasses.light,
        className,
      )}
    >
      <Icon className={cn('size-5', colorClasses.base)} aria-hidden="true" />
    </div>
  );
}
