import { useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { parseSmartTaskInput } from '../lib/smartParse';
import type { Priority } from '../types/domain';

export function MobileQuickAddDock({
  onAdd,
  disabled,
}: {
  onAdd: (payload: { title: string; dueDate: string | null; priority: Priority }) => Promise<unknown>;
  disabled: boolean;
}) {
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled || submitting || !text.trim()) return;
    const parsed = parseSmartTaskInput(text);
    if (!parsed.cleanTitle.trim()) return;
    setSubmitting(true);
    await onAdd({
      title: parsed.cleanTitle.trim(),
      dueDate: parsed.dueDate,
      priority: parsed.priority ?? 'none',
    });
    setText('');
    setSubmitting(false);
  };

  if (disabled) return null;

  return (
    <div className="pb-safe pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pt-2 md:hidden">
      <form
        onSubmit={handleSubmit}
        className="glass-card pointer-events-auto flex items-center gap-2 rounded-2xl border border-slate-200/90 p-1.5 shadow-2xl dark:border-white/15"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-300">
          <Sparkles className="h-4 w-4" />
        </div>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Quick add task…"
          aria-label="Quick add task"
          className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={!text.trim() || submitting}
          aria-label="Add task"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white transition active:scale-95 disabled:opacity-35 dark:bg-indigo-500"
        >
          <Plus className="h-4.5 w-4.5 stroke-[2.5]" />
        </button>
      </form>
    </div>
  );
}
