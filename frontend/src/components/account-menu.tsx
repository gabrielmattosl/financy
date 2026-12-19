// Figma: Header › avatar com iniciais
import { Link } from 'react-router';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ROUTES } from '@/lib/constants';
import { getInitials } from '@/lib/format';
import { useAuthStore } from '@/store/auth';

export function AccountMenu() {
  const user = useAuthStore((state) => state.user);
  const initials = getInitials(user?.name ?? '');

  return (
    <Link
      to={ROUTES.profile}
      aria-label="Perfil"
      className="focus-visible:ring-brand-base rounded-full focus-visible:ring-2 focus-visible:outline-none"
    >
      <Avatar>
        <AvatarFallback className="bg-gray-200 font-medium text-gray-800">
          {initials}
        </AvatarFallback>
      </Avatar>
    </Link>
  );
}
