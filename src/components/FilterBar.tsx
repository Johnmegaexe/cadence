import { ArrowUpDown, ChevronDown, Search, Trash2, X } from 'lucide-react';
import type { FilterMode, SortMode } from '../types/domain';

export function FilterBar({
  filter,
  onFilterChange,
  search,
  onSearchChange,
  sortMode,
  onSortChange,
  counts,
  canEdit,
  onClearCompleted,
}: {
  filter: FilterMode;
  onFilterChange: (next: FilterMode) => void;
  search: string;
  onSearchChange: (next: string) => void;
  sortMode: SortMode;
  onSortChange: (next: SortMode) => void;
  counts: { all: number; open: number; done: number };
  canEdit: boolean;
  onClearCompleted: () => void;
}) {
  const tabs: Array<{ id: FilterMode; label: string; count: number }> = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'open', label: 'Open', count: counts.open },
    { id: 'done', label: 'Done', count: counts.done },
  ];

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
      {/*
       * Apple-style segmented control. Full-bleed thirds on a phone so each
       * tab is a comfortable thumb target; content-width from `sm` up.
       */}
      <div
        role="tablist"
        aria-label="Filter tasks"
        className="grid w-full grid-cols-3 rounded-xl bg-slate-200/65 p-1 sm:inline-flex sm:w-fit dark:bg-white/8"
      >
        {tabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onFilterChange(tab.id)}
              className={`touch-target inline-flex h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold transition sm:h-auto sm:py-1.5 sm:text-xs ${
                active
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`tabular-nums rounded-full px-1.5 py-0.2 text-[11px] font-bold sm:text-[10px] ${
                  active
                    ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300'
                    : 'bg-slate-300/60 text-slate-600 dark:bg-white/10 dark:text-slate-400'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search + Sort + Clear completed */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:w-44 sm:flex-initial">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 sm:left-2.5 sm:h-3.5 sm:w-3.5" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter tasks…"
            aria-label="Search tasks in list"
            className="h-11 w-full rounded-xl border border-slate-200/80 bg-white/80 pl-10 pr-11 text-base text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white sm:h-auto sm:py-1.5 sm:pl-8 sm:pr-7 sm:text-xs dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:focus:bg-slate-900"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-slate-400 hover:text-slate-700 sm:right-2 sm:h-auto sm:w-auto dark:hover:text-slate-200"
            >
              <X className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
            </button>
          )}
        </div>

        {/*
         * `sm:contents` dissolves this row from `sm` up, so the sort control
         * and Clear completed rejoin the single desktop line unchanged.
         */}
        <div className="flex items-center gap-2 sm:contents">
          <label className="relative inline-flex min-w-0 flex-1 items-center sm:flex-initial">
            <ArrowUpDown className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400 sm:left-2.5 sm:h-3 sm:w-3" />
            <select
              value={sortMode}
              onChange={(e) => onSortChange(e.target.value as SortMode)}
              aria-label="Sort tasks"
              className="h-11 w-full appearance-none rounded-xl border border-slate-200/80 bg-white/80 pl-10 pr-10 text-base font-medium text-slate-700 outline-none transition hover:bg-white focus:border-indigo-400 sm:h-auto sm:w-auto sm:py-1.5 sm:pl-7 sm:pr-6 sm:text-xs dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <option value="manual">Manual order</option>
              <option value="dueDate">Due date</option>
              <option value="priority">Priority</option>
              <option value="created">Newest first</option>
            </select>
            {/* The desktop trigger has always been bare; a phone needs the hint. */}
            <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-slate-400 sm:hidden" />
          </label>

          {canEdit && counts.done > 0 && (
            <button
              type="button"
              onClick={onClearCompleted}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/80 px-3.5 text-[13px] font-semibold text-slate-600 transition active:scale-[0.97] motion-reduce:active:scale-100 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 sm:h-auto sm:px-2.5 sm:py-1.5 sm:text-xs sm:active:scale-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
            >
              <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              <span>Clear completed</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
