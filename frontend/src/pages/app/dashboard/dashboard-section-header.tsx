import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

interface DashboardSectionHeaderProps {
  title: string;
  actionLabel: string;
  actionTo: string;
}

export function DashboardSectionHeader({
  title,
  actionLabel,
  actionTo,
}: DashboardSectionHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
      <h2 className="text-xs font-medium tracking-wider text-gray-500 uppercase">{title}</h2>
      <Link
        to={actionTo}
        className="text-brand-base hover:text-brand-dark focus-visible:ring-brand-base inline-flex items-center gap-1 rounded text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
      >
        {actionLabel}
        <ChevronRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
