import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, CalendarOff, ChevronLeft, ChevronRight } from 'lucide-react';
import { PopoverShell } from './PopoverShell';
import { useDismiss } from '../hooks/useDismiss';
import {
  formatDueBadge,
  getMonthMatrix,
  getNextWeekIso,
  getTodayIso,
  getTomorrowIso,
  getWeekendIso,
  parseLocalIsoDate,
  toLocalIsoDate,
} from '../lib/dateUtils';

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function shortDay(iso: string): string {
  const parsed = parseLocalIsoDate(iso);
  if (!parsed) return '';
  return new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(parsed);
}

/**
 * Due-date dropdown: quick presets plus a full month grid, anchored on desktop
 * and presented as a bottom sheet on phones.
 */
export function DatePickerPopover({
  value,
  onChange,
  isDone = false,
  disabled = false,
  compact = false,
  label = 'Due date',
  align = 'right',
  className = '',
}: {
  value: string | null;
  onChange: (next: string | null) => void;
  isDone?: boolean;
  disabled?: boolean;
  compact?: boolean;
  label?: string;
  align?: 'left' | 'right';
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);

  useDismiss(wrapperRef, open, close);

  const todayIso = getTodayIso();
  const [cursor, setCursor] = useState(() => {
    const parsed = value ? parseLocalIsoDate(value) : null;
    const base = parsed ?? new Date();
    return { year: base.getFullYear(), month: base.getMonth() };
  });

  // Re-centre on the selected month each time the dropdown is reopened
  useEffect(() => {
    if (!open) return;
    const parsed = value ? parseLocalIsoDate(value) : null;
    const base = parsed ?? new Date();
    setCursor({ year: base.getFullYear(), month: base.getMonth() });
  }, [open, value]);

  const weeks = useMemo(() => getMonthMatrix(cursor.year, cursor.month), [cursor]);

  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(
        new Date(cursor.year, cursor.month, 1),
      ),
    [cursor],
  );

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

  const pick = (iso: string | null) => {
    onChange(iso);
    close();
  };

  const shiftMonth = (delta: number) => {
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const presets: Array<{ label: string; iso: string }> = [
    { label: 'Today', iso: todayIso },
    { label: 'Tomorrow', iso: getTomorrowIso() },
    { label: 'Weekend', iso: getWeekendIso() },
    { label: 'Next week', iso: getNextWeekIso() },
  ];

  return (
    <div className={`relative inline-flex ${className}`} ref={wrapperRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={badge ? `${label}: ${badge.label}` : `Set ${label.toLowerCase()}`}
        className={`inline-flex items-center gap-1.5 rounded-full font-medium transition active:scale-95 disabled:cursor-default disabled:opacity-70 disabled:active:scale-100 ${
          compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-xs'
        } ${toneClass}`}
      >
        <Calendar className={compact ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} />
        <span className="whitespace-nowrap">{badge ? badge.label : compact ? 'Date' : label}</span>
      </button>

      {!disabled && (
        <PopoverShell
          open={open}
          onClose={close}
          anchorRef={wrapperRef}
          title={label}
          align={align}
          width="w-[19rem]"
        >
          {/* Quick presets */}
          <div className="grid grid-cols-2 gap-1.5">
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => pick(preset.iso)}
                className={`flex items-center justify-between gap-1 rounded-xl px-3 py-2 text-left text-xs font-semibold transition active:scale-[0.98] ${
                  value === preset.iso
                    ? 'bg-indigo-500/12 text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-200'
                    : 'bg-slate-100/80 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-200'
                }`}
              >
                <span>{preset.label}</span>
                <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                  {shortDay(preset.iso)}
                </span>
              </button>
            ))}
          </div>

          <div className="my-2.5 border-t border-slate-100 dark:border-white/10" />

          {/* Month navigation */}
          <div className="mb-1.5 flex items-center justify-between px-1">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 active:scale-90 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{monthLabel}</span>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 active:scale-90 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-0.5 px-0.5 pb-1">
            {WEEKDAY_LABELS.map((day, index) => (
              <div
                key={`${day}-${index}`}
                aria-hidden="true"
                className="pb-1 text-center text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500"
              >
                {day}
              </div>
            ))}

            {weeks.flat().map((date) => {
              const iso = toLocalIsoDate(date);
              const inMonth = date.getMonth() === cursor.month;
              const isSelected = iso === value;
              const isToday = iso === todayIso;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => pick(iso)}
                  aria-label={new Intl.DateTimeFormat(undefined, { dateStyle: 'full' }).format(date)}
                  aria-pressed={isSelected}
                  className={`tabular-nums relative flex h-9 items-center justify-center rounded-lg text-xs font-semibold transition active:scale-90 sm:h-8 ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : inMonth
                        ? 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-200 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-100'
                        : 'text-slate-300 hover:bg-slate-100 dark:text-slate-600 dark:hover:bg-white/5'
                  }`}
                >
                  {date.getDate()}
                  {isToday && !isSelected && (
                    <span
                      className="absolute bottom-1 h-1 w-1 rounded-full bg-indigo-500"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {value && (
            <>
              <div className="my-1.5 border-t border-slate-100 dark:border-white/10" />
              <button
                type="button"
                onClick={() => pick(null)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 active:scale-[0.99] sm:py-2 dark:text-rose-400 dark:hover:bg-rose-500/15"
              >
                <CalendarOff className="h-3.5 w-3.5" />
                Clear due date
              </button>
            </>
          )}
        </PopoverShell>
      )}
    </div>
  );
}
