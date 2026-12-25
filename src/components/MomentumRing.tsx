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
  const strokeWidth = 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      aria-label={total === 0 ? 'No tasks yet' : `${pct}% completed (${doneCount} of ${total})`}
      title={total === 0 ? 'Add a task to track momentum' : `${doneCount} of ${total} completed`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id={`momentum-grad-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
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
          stroke={`url(#momentum-grad-${size})`}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className={`transition-all duration-500 ease-out ${allDone ? 'animate-shimmer-ring' : ''}`}
        />
      </svg>
      <span
        className={`tabular-nums absolute text-[11px] font-bold tracking-tight ${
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
