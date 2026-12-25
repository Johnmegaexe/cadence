import { useCallback, useMemo, useRef, useState } from 'react';
import { ArrowUp, Plus, Sparkles } from 'lucide-react';
import { DatePickerPopover } from './DatePickerPopover';
import { PriorityMenu } from './PriorityMenu';
import { useDismiss } from '../hooks/useDismiss';
import { useKeyboardInset } from '../hooks/useVisualViewport';
import { parseSmartTaskInput } from '../lib/smartParse';
import type { Priority } from '../types/domain';

/**
 * Lifts the two dropdown triggers to a 44px target. Both components render a
 * single trigger button in-place and portal their panel to <body>, so a
 * descendant selector can only ever reach the trigger.
 */
const TOUCH_TRIGGER = '[&_button]:min-h-11 [&_button]:px-3 [&_button]:text-xs';

/**
 * The phone's primary capture surface — the inline QuickAddBar is hidden below
 * `md`. Collapsed it is one 44px row docked above the home indicator; focusing
 * the field expands it into a composer with due-date and priority dropdowns and
 * dims the page behind it.
 *
 * It rides the on-screen keyboard through `kb-bottom`, which reads the
 * `--kb-inset` variable published by useVisualViewport().
 */
export function MobileQuickAddDock({
  onAdd,
  disabled,
}: {
  onAdd: (payload: { title: string; dueDate: string | null; priority: Priority }) => Promise<unknown>;
  disabled: boolean;
}) {
  const [text, setText] = useState('');
  const [manualDueDate, setManualDueDate] = useState<string | null>(null);
  const [manualPriority, setManualPriority] = useState<Priority | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [composing, setComposing] = useState(false);

  const dockRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Only used to decide whether the home-indicator gap is still relevant; the
  // dock's own offset comes from the `kb-bottom` utility, not from JS.
  const keyboardOpen = useKeyboardInset() > 0;

  const parsed = useMemo(() => parseSmartTaskInput(text), [text]);
  const effectiveDueDate = manualDueDate ?? parsed.dueDate;
  const effectivePriority: Priority = manualPriority ?? parsed.priority ?? 'none';

  const hasText = text.trim().length > 0;
  // A draft keeps the composer open even after the keyboard goes away, so the
  // date and priority chips stay editable.
  const expanded = composing || hasText;

  const collapse = useCallback(() => {
    setComposing(false);
    inputRef.current?.blur();
    if (!hasText) {
      setManualDueDate(null);
      setManualPriority(null);
    }
  }, [hasText]);

  // Tapping the page (or Escape) puts the composer away. Taps inside a portalled
  // date/priority sheet are excluded by useDismiss itself. Bound to `composing`
  // rather than `expanded` so a parked draft neither swallows Escape nor gets
  // thrown away by a tap somewhere else.
  useDismiss(dockRef, composing, collapse);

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
    setComposing(false);
    // Drop the keyboard so the task that was just added is actually visible.
    inputRef.current?.blur();
  };

  if (disabled) return null;

  return (
    <>
      {/* Scrim: focuses the composer and makes an outside tap an obvious dismiss */}
      {composing && (
        <div
          aria-hidden="true"
          onClick={collapse}
          className="animate-fade-in fixed inset-0 z-30 bg-gradient-to-t from-slate-950/45 via-slate-950/20 to-slate-950/5 md:hidden dark:from-slate-950/70 dark:via-slate-950/35"
        />
      )}

      <div
        ref={dockRef}
        className={`kb-bottom pointer-events-none fixed inset-x-0 z-40 px-3 pt-2 md:hidden ${
          keyboardOpen ? 'pb-2' : 'pb-safe'
        }`}
      >
        <form
          onSubmit={handleSubmit}
          className={`glass-card pointer-events-auto flex flex-col gap-2 rounded-[22px] border p-1.5 shadow-2xl transition-colors ${
            expanded
              ? 'border-indigo-300/90 dark:border-indigo-400/40'
              : 'border-slate-200/90 dark:border-white/15'
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl transition-colors ${
                expanded
                  ? 'bg-indigo-500 text-white'
                  : 'bg-indigo-500/12 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300'
              }`}
            >
              <Sparkles className="h-4.5 w-4.5" />
            </span>

            <input
              ref={inputRef}
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onFocus={() => setComposing(true)}
              placeholder="Quick add task…"
              aria-label="Quick add task"
              autoComplete="off"
              autoCorrect="on"
              enterKeyHint="done"
              className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
            />

            <button
              type="submit"
              disabled={!parsed.cleanTitle.trim() || submitting}
              aria-label="Add task"
              className="tap-scale flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-white disabled:opacity-35 dark:bg-indigo-500"
            >
              {expanded ? (
                <ArrowUp className="h-5 w-5 stroke-[2.5]" />
              ) : (
                <Plus className="h-5 w-5 stroke-[2.5]" />
              )}
            </button>
          </div>

          {expanded && (
            <div className="animate-float-in flex flex-wrap items-center gap-1.5 border-t border-slate-200/70 pt-1.5 dark:border-white/10">
              <DatePickerPopover
                value={effectiveDueDate}
                onChange={(next) => setManualDueDate(next)}
                compact
                label="Date"
                align="left"
                className={`shrink-0 ${TOUCH_TRIGGER}`}
              />

              <div className={`inline-flex shrink-0 ${TOUCH_TRIGGER}`}>
                <PriorityMenu
                  value={effectivePriority}
                  onChange={(next) => setManualPriority(next)}
                  compact
                  align="left"
                />
              </div>

              {parsed.matchedTokens.length > 0 && (
                <span className="ml-auto inline-flex shrink-0 items-center gap-1 pr-1.5 text-[11px] font-semibold text-indigo-500 dark:text-indigo-300">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Auto
                </span>
              )}
            </div>
          )}
        </form>
      </div>
    </>
  );
}
