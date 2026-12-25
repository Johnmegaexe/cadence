export function CadenceLogo({
  size = 32,
  showWordmark = false,
  className = '',
}: {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0 drop-shadow-sm"
      >
        <defs>
          <linearGradient id="cadence-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="52%" stopColor="#312E81" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <radialGradient id="cadence-orb" cx="78%" cy="22%" r="60%">
            <stop offset="0%" stopColor="#818CF8" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#818CF8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#cadence-bg)" />
        <rect width="64" height="64" rx="16" fill="url(#cadence-orb)" />
        <circle cx="32" cy="32" r="18" stroke="#E0E7FF" strokeOpacity="0.34" strokeWidth="2.4" />
        <path
          d="M22.5 32.5L29 39L42 25"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showWordmark && (
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
          Cadence
        </span>
      )}
    </span>
  );
}
