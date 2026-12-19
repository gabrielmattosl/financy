// Figma: Header › link de navegação
import { Link, type LinkProps, useLocation } from 'react-router';

import { cn } from '@/lib/utils';

export function NavLink({ className, to, ...props }: LinkProps) {
  const { pathname } = useLocation();
  const isCurrent = pathname === to;

  return (
    <Link
      to={to}
      data-current={isCurrent}
      aria-current={isCurrent ? 'page' : undefined}
      className={cn(
        'focus-visible:ring-brand-base data-[current=true]:text-brand-base rounded-md px-1 py-1 text-sm font-medium text-gray-600 transition-colors hover:text-gray-800 focus-visible:ring-2 focus-visible:outline-none data-[current=true]:font-semibold',
        className,
      )}
      {...props}
    />
  );
}
