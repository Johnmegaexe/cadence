import { useEffect, useRef, useState } from 'react';
import { Calendar, X } from 'lucide-react';
import {
  formatDueBadge,
  getNextWeekIso,
  getTodayIso,
  getTomorrowIso,
} from '../lib/dateUtils';

export function DatePickerPopover({
  value,
  onChange,
  isDone = false,
  disabled = false,
  compact = false,
  label = 'Due date',
}: {
  value: string | null;
  onChange: (next: string | null) => void;
  isDone?: boolean;
  disabled?: boolean;
  compact?: boolean;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const badge = formatDueBadge(value, isDone);

  const toneClass = !badge
    ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100'
    : badge.tone === 'overdue'
      ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30'
      : badge.tone === 'today'
        ? 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200 hover:bg-indigo-100 dark:bg-indigo-500/20 dark:text-indigo-200 dark:ring-indigo-400/30'
        : badge.tone === 'tomorrow'
          ? 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200 hover:bg-sky-100 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30'
          : badge.tone === 'done'
            ? 'bg-slate-100 text-slate-400 dark:bg-white/5 dark:text-slate-500'
            : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70 dark:bg-white/10 dark:text-slate-300';

  return (
    <div className="relative inline-flex" ref={ref}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        aria-label={badge ? `${label}: ${badge.label}` : `Set ${label.toLowerCase()}`}
        className={`inline-flex items-center gap-1.5 rounded-full text-xs font-medium transition disabled:cursor-default disabled:opacity-70 ${
          compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1'
        } ${toneClass}`}
      >
        <Calendar className={compact ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} />
        <span className="whitespace-nowrap">{badge ? badge.label : compact ? 'Date' : label}</span>
      </button>

      {open && !disabled && (
        <div
          role="dialog"
          aria-label="Choose due date"
          className="animate-float-in absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl border border-slate-200/80 bg-white/95 p-2 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/95"
        >
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                onChange(getTodayIso());
                setOpen(false);
              }}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-200 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-200"
            >
              <span>Today</span>
              <span className="tabular-nums text-[11px] text-slate-400">{getTodayIso().slice(5)}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(getTomorrowIso());
                setOpen(false);
              }}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-200 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-200"
            >
              <span>Tomorrow</span>
              <span className="tabular-nums text-[11px] text-slate-400">{getTomorrowIso().slice(5)}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(getNextWeekIso());
                setOpen(false);
              }}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-200 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-200"
            >
              <span>Next week</span>
              <span className="tabular-nums text-[11px] text-slate-400">{getNextWeekIso().slice(5)}</span>
            </button>
          </div>

          <div className="my-2 border-t border-slate-100 dark:border-white/10" />

          <label className="block px-1 pb-1">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Custom date
            </span>
            <input
              type="date"
              value={value ?? ''}
              onChange={(e) => {
                onChange(e.target.value || null);
                setOpen(false);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-800 dark:text-slate-100"
            />
          </label>

          {value && (
            <button
              type="button"
              onClick={() => {
                onChange(null);
                setOpen(false);
              }}
              className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
            >
              <X className="h-3.5 w-3.5" />
              Clear date
            </button>
          )}
        </div>
      )}
    </div>
  );
}
