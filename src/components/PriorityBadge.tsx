import { PRIORITY_META, type Priority } from '../types/domain';

export function PriorityBadge({
  priority,
  showNone = false,
  className = '',
}: {
  priority: Priority;
  showNone?: boolean;
  className?: string;
}) {
  if (priority === 'none' && !showNone) return null;
  const meta = PRIORITY_META[priority];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold leading-4 ${meta.badgeClass} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
