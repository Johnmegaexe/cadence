import { CheckCircle2, Plus, Sparkles } from 'lucide-react';

export function EmptyListState({
  variant,
  onPrimaryAction,
}: {
  variant: 'no-tasks' | 'all-done' | 'no-filter-matches' | 'no-lists';
  onPrimaryAction?: () => void;
}) {
  if (variant === 'no-lists') {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center px-6 py-20 text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500/15 via-blue-500/10 to-sky-400/20 text-indigo-600 ring-1 ring-indigo-500/15 dark:text-indigo-300">
          <Sparkles className="h-7 w-7" />
        </div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Welcome to Cadence
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Create your first list to start organizing tasks with smart due dates, drag-and-drop, and
          instant cloud sync.
        </p>
        {onPrimaryAction && (
          <button
            type="button"
            onClick={onPrimaryAction}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-slate-800 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            <Plus className="h-4 w-4" />
            Create your first list
          </button>
        )}
      </div>
    );
  }

  if (variant === 'all-done') {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-emerald-200/70 bg-emerald-50/50 px-6 py-12 text-center dark:border-emerald-500/20 dark:bg-emerald-500/5">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Inbox zero — everything is done!
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Enjoy the calm momentum, or add your next priority above.
        </p>
      </div>
    );
  }

  if (variant === 'no-filter-matches') {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300/80 px-6 py-12 text-center dark:border-white/15">
        <p className="font-display text-base font-semibold text-slate-700 dark:text-slate-200">
          No matching tasks
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Try switching the filter or clearing your search query.
        </p>
        {onPrimaryAction && (
          <button
            type="button"
            onClick={onPrimaryAction}
            className="mt-4 rounded-xl bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15"
          >
            Reset filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300/80 px-6 py-14 text-center dark:border-white/15">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
        <Sparkles className="h-6 w-6" />
      </div>
      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
        A quiet, blank slate
      </h3>
      <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">
        Add a task above — try typing{' '}
        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-indigo-600 dark:bg-white/10 dark:text-indigo-300">
          tomorrow !high
        </span>{' '}
        to auto-tag it.
      </p>
    </div>
  );
}
