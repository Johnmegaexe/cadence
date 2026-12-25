import React, { useMemo, useState } from 'react';
import { Calendar, Flag, Plus, Sparkles } from 'lucide-react';
import { DatePickerPopover } from './DatePickerPopover';
import { parseSmartTaskInput } from '../lib/smartParse';
import { PRIORITY_META, type Priority } from '../types/domain';

const PRIORITIES: Priority[] = ['none', 'low', 'medium', 'high'];

export function QuickAddBar({
  inputRef,
  onAdd,
  disabled = false,
  placeholder = 'Add a task… try "Ship deck tomorrow !high"',
}: {
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onAdd: (payload: { title: string; dueDate: string | null; priority: Priority }) => Promise<unknown>;
  disabled?: boolean;
  placeholder?: string;
}) {
  const [text, setText] = useState('');
  const [manualDueDate, setManualDueDate] = useState<string | null>(null);
  const [manualPriority, setManualPriority] = useState<Priority | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const parsed = useMemo(() => parseSmartTaskInput(text), [text]);
  const effectiveDueDate = manualDueDate ?? parsed.dueDate;
  const effectivePriority: Priority = manualPriority ?? parsed.priority ?? 'none';

  const cyclePriority = () => {
    const idx = PRIORITIES.indexOf(effectivePriority);
    setManualPriority(PRIORITIES[(idx + 1) % PRIORITIES.length]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled || submitting) return;
    const titleToSave = parsed.cleanTitle.trim();
    if (!titleToSave) return;

    setSubmitting(true);
    await onAdd({
      title: titleToSave,
      dueDate: effectiveDueDate,
      priority: effectivePriority,
    });
    setText('');
    setManualDueDate(null);
    setManualPriority(null);
    setSubmitting(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-card rounded-2xl border border-slate-200/80 p-2 shadow-sm transition focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/12 dark:border-white/10 dark:focus-within:border-indigo-400/60"
    >
      <div className="flex items-center gap-2.5 px-2">
        <div
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={text}
          disabled={disabled}
          onChange={(e) => setText(e.target.value)}
          placeholder={disabled ? 'View-only list — cannot add items' : placeholder}
          aria-label="New task title"
          autoComplete="off"
          enterKeyHint="done"
          /*
           * This bar only renders from `md` up (the phone uses MobileQuickAddDock),
           * so `md:text-sm` is its real size — `text-base` is the iOS no-zoom floor
           * for any narrower context it might be reused in.
           */
          className="min-w-0 flex-1 bg-transparent py-2 text-base text-slate-900 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed md:text-sm dark:text-white dark:placeholder:text-slate-500"
        />

        <div className="hidden items-center gap-1.5 sm:flex">
          {/*
           * Tablets drive this bar with a thumb: `pointer-coarse` lifts both chips
           * and the submit button to a 44px target without touching the mouse-driven
           * desktop rendering.
           */}
          <DatePickerPopover
            value={effectiveDueDate}
            onChange={(next) => setManualDueDate(next)}
            disabled={disabled}
            compact
            label="Date"
            className="pointer-coarse:[&>button]:min-h-11 pointer-coarse:[&>button]:px-3"
          />

          <button
            type="button"
            disabled={disabled}
            onClick={cyclePriority}
            aria-label={`Priority: ${PRIORITY_META[effectivePriority].label}. Click to cycle.`}
            className={`pointer-coarse:min-h-11 pointer-coarse:px-3 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold transition ${
              effectivePriority === 'none'
                ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10'
                : PRIORITY_META[effectivePriority].badgeClass
            }`}
          >
            <Flag className="h-3 w-3" />
            <span>{effectivePriority === 'none' ? 'Priority' : PRIORITY_META[effectivePriority].label}</span>
          </button>
        </div>

        <button
          type="submit"
          disabled={disabled || submitting || !parsed.cleanTitle.trim()}
          className="pointer-coarse:min-h-11 pointer-coarse:px-4 shrink-0 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          Add
        </button>
      </div>

      {/* Live smart-parse preview chips */}
      {(parsed.dueDateLabel || parsed.priority || manualDueDate || (manualPriority && manualPriority !== 'none')) &&
        text.trim().length > 0 && (
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 border-t border-slate-100 px-2 pt-2 text-[11px] dark:border-white/5">
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Sparkles className="h-3 w-3 text-indigo-400" />
              Auto-tagged:
            </span>
            {(manualDueDate ?? parsed.dueDate) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">
                <Calendar className="h-3 w-3" />
                {manualDueDate ?? parsed.dueDateLabel}
              </span>
            )}
            {effectivePriority !== 'none' && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${PRIORITY_META[effectivePriority].badgeClass}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${PRIORITY_META[effectivePriority].dotClass}`} />
                {PRIORITY_META[effectivePriority].label} priority
              </span>
            )}
          </div>
        )}
    </form>
  );
}
