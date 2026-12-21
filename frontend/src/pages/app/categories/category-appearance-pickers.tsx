import type { CategoryColor, CategoryIcon } from '@/graphql/types';
import {
  CATEGORY_COLOR_LABELS,
  CATEGORY_COLOR_MAP,
  CATEGORY_COLORS,
  CATEGORY_ICON_LABELS,
  CATEGORY_ICON_MAP,
  CATEGORY_ICONS,
} from '@/lib/constants';
import { cn } from '@/lib/utils';

interface CategoryAppearancePickersProps {
  selectedIcon: CategoryIcon;
  selectedColor: CategoryColor;
  disabled: boolean;
  onSelectIcon: (icon: CategoryIcon) => void;
  onSelectColor: (color: CategoryColor) => void;
}

export function CategoryAppearancePickers({
  selectedIcon,
  selectedColor,
  disabled,
  onSelectIcon,
  onSelectColor,
}: CategoryAppearancePickersProps) {
  return (
    <>
      <div className="space-y-2">
        <span
          id="category-icon-label"
          className="block text-sm leading-none font-medium text-gray-700 select-none"
        >
          Ícone
        </span>
        <div
          role="group"
          aria-labelledby="category-icon-label"
          className="grid grid-cols-4 gap-2 sm:grid-cols-8"
        >
          {CATEGORY_ICONS.map((icon) => {
            const Icon = CATEGORY_ICON_MAP[icon];
            const isSelected = selectedIcon === icon;

            return (
              <button
                key={icon}
                type="button"
                disabled={disabled}
                aria-label={CATEGORY_ICON_LABELS[icon]}
                aria-pressed={isSelected}
                onClick={() => onSelectIcon(icon)}
                className={cn(
                  'focus-visible:ring-brand-base flex h-10 w-full items-center justify-center rounded-lg border transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
                  isSelected
                    ? 'border-brand-base bg-gray-100 text-gray-800'
                    : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300 hover:text-gray-700',
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <span
          id="category-color-label"
          className="block text-sm leading-none font-medium text-gray-700 select-none"
        >
          Cor
        </span>
        <div role="group" aria-labelledby="category-color-label" className="grid grid-cols-7 gap-2">
          {CATEGORY_COLORS.map((color) => {
            const colorClasses = CATEGORY_COLOR_MAP[color];
            const isSelected = selectedColor === color;

            return (
              <button
                key={color}
                type="button"
                disabled={disabled}
                aria-label={CATEGORY_COLOR_LABELS[color]}
                aria-pressed={isSelected}
                onClick={() => onSelectColor(color)}
                className={cn(
                  'focus-visible:ring-brand-base flex h-8 w-full items-center justify-center rounded-lg border p-1 transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
                  isSelected ? 'border-brand-base' : 'border-gray-200 hover:border-gray-300',
                )}
              >
                <span className={cn('h-full w-full rounded-sm', colorClasses.swatch)} />
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
