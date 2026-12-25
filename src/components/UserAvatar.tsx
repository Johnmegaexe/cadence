import { getAvatarAccentClass, type AvatarAccentId, type UserProfile } from '../types/domain';

function getInitials(user: Pick<UserProfile, 'displayName' | 'email'>): string {
  const source = (user.displayName || user.email || '?').trim();
  const words = source.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

/*
 * Sizes are written phone-first, then handed back to their desktop values at
 * `sm`:
 * - `sm` sits inside the mobile top bar and the sidebar footer, next to 36px
 *   icon buttons. It matches them on a phone and keeps its compact 32px on
 *   desktop; `.touch-target` lifts the hit area of whatever button wraps it to
 *   44x44 on touch without changing how big the circle looks.
 * - `md` is already a 44px target (modal header).
 * - `lg` is the identity card portrait — one step down on a phone so a long
 *   email still has room beside it at 320px.
 */
const SIZE_CLASS = {
  sm: 'touch-target h-9 w-9 text-xs sm:h-8 sm:w-8',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-lg sm:h-16 sm:w-16 sm:text-xl',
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
