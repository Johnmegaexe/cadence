import { useCallback, useRef, useState } from 'react';
import { Check, ChevronDown, Flag } from 'lucide-react';
import { PopoverItem, PopoverShell } from './PopoverShell';
import { useDismiss } from '../hooks/useDismiss';
import { PRIORITY_META, PRIORITY_ORDER, type Priority } from '../types/domain';

/**
 * Priority (severity) dropdown. Replaces the old click-to-cycle button so the
 * full scale is one tap away instead of up to three.
 */
export function PriorityMenu({
  value,
  onChange,
  disabled = false,
  compact = false,
  align = 'right',
  showEmptyLabel = true,
}: {
  value: Priority;
  onChange: (next: Priority) => void;
  disabled?: boolean;
  compact?: boolean;
  align?: 'left' | 'right';
  /** When false, a `none` priority renders as a quiet icon-only trigger. */
  showEmptyLabel?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);

  useDismiss(wrapperRef, open, close);

  const meta = PRIORITY_META[value];
  const isEmpty = value === 'none';

  return (
    <div className="relative inline-flex" ref={wrapperRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Priority: ${meta.label}${disabled ? '' : '. Change priority'}`}
        className={`inline-flex items-center gap-1.5 rounded-full font-semibold transition active:scale-95 disabled:cursor-default disabled:opacity-70 disabled:active:scale-100 ${
          compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-xs'
        } ${
          isEmpty
            ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100'
            : `${meta.badgeClass} hover:brightness-[0.97]`
        }`}
      >
        {isEmpty ? (
          <Flag className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotClass}`} aria-hidden="true" />
        )}
        {(!isEmpty || showEmptyLabel) && (
          <span className="whitespace-nowrap">{isEmpty ? 'Priority' : meta.label}</span>
        )}
        {!disabled && <ChevronDown className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />}
      </button>

      {!disabled && (
        <PopoverShell
          open={open}
          onClose={close}
          anchorRef={wrapperRef}
          title="Priority"
          align={align}
          width="w-48"
        >
          <div className="space-y-0.5" role="menu" aria-label="Priority options">
            {PRIORITY_ORDER.map((priority) => {
              const option = PRIORITY_META[priority];
              return (
                <PopoverItem
                  key={priority}
                  active={priority === value}
                  onClick={() => {
                    if (priority !== value) onChange(priority);
                    close();
                  }}
                  leading={
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${option.dotClass}`}
                      aria-hidden="true"
                    />
                  }
                  trailing={
                    priority === value ? (
                      <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />
                    ) : undefined
                  }
                >
                  {option.label}
                </PopoverItem>
              );
            })}
          </div>
        </PopoverShell>
      )}
    </div>
  );
}
