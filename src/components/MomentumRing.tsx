import { useId } from 'react';

export function MomentumRing({
  openCount,
  doneCount,
  accentColor = '#6366F1',
  size = 56,
}: {
  openCount: number;
  doneCount: number;
  accentColor?: string;
  size?: number;
}) {
  const total = openCount + doneCount;
  const pct = total === 0 ? 0 : Math.round((doneCount / total) * 100);
  const allDone = total > 0 && openCount === 0;
  /*
   * The stroke tracks the diameter so the ring keeps the same optical weight
   * when a phone renders it small: a fixed 5px band swallows a 44px ring and
   * leaves no room for the label. Capped at 5 so the 48px and 58px rings the
   * landing page and the list header draw are pixel-identical to before.
   */
  const strokeWidth = Math.min(5, Math.max(3.5, Math.round(size * 1.05) / 10));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;
  /*
   * One gradient per instance. Keying the id off `size` alone collided
   * whenever two rings of the same size shared a page, and the second ring
   * silently inherited the first one's accent colour.
   */
  const gradientId = `momentum-grad-${useId().replace(/:/g, '')}`;
  // Legibility beats proportionality: 11px still reads cleanly at a 42px ring.
  const labelPx = size < 42 ? 10 : 11;

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      aria-label={total === 0 ? 'No tasks yet' : `${pct}% completed (${doneCount} of ${total})`}
      title={total === 0 ? 'Add a task to track momentum' : `${doneCount} of ${total} completed`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={allDone ? '#10B981' : accentColor} />
            <stop offset="100%" stopColor={allDone ? '#34D399' : '#38BDF8'} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-slate-200/80 dark:stroke-white/10"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          stroke={`url(#${gradientId})`}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className={`transition-all duration-500 ease-out motion-reduce:transition-none ${
            allDone ? 'animate-shimmer-ring' : ''
          }`}
        />
      </svg>
      <span
        style={{ fontSize: labelPx }}
        className={`tabular-nums absolute font-bold leading-none tracking-tight ${
          allDone
            ? 'text-emerald-600 dark:text-emerald-400'
            : 'text-slate-700 dark:text-slate-200'
        }`}
      >
        {total === 0 ? '—' : `${pct}%`}
      </span>
    </div>
  );
}
