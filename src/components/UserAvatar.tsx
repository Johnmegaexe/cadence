import { getAvatarAccentClass, type AvatarAccentId, type UserProfile } from '../types/domain';

function getInitials(user: Pick<UserProfile, 'displayName' | 'email'>): string {
  const source = (user.displayName || user.email || '?').trim();
  const words = source.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

const SIZE_CLASS = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-xl',
} as const;

export function UserAvatar({
  user,
  accent,
  size = 'sm',
  className = '',
}: {
  user: Pick<UserProfile, 'displayName' | 'email'>;
  accent: AvatarAccentId;
  size?: keyof typeof SIZE_CLASS;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-bold text-white shadow-xs ${getAvatarAccentClass(
        accent,
      )} ${SIZE_CLASS[size]} ${className}`}
    >
      {getInitials(user)}
    </span>
  );
}
