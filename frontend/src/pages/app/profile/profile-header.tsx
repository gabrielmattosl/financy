import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getInitials } from '@/lib/format';

export interface ProfileHeaderProps {
  name: string;
  email: string;
}

export function ProfileHeader({ name, email }: ProfileHeaderProps) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <Avatar className="size-16">
        <AvatarFallback className="bg-gray-200 text-xl font-semibold text-gray-800">
          {getInitials(name)}
        </AvatarFallback>
      </Avatar>

      <div className="space-y-0.5">
        <h2 className="text-lg font-semibold text-gray-800">{name}</h2>
        <p className="text-sm text-gray-500">{email}</p>
      </div>
    </div>
  );
}
