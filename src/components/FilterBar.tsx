import { ArrowUpDown, Search, Trash2, X } from 'lucide-react';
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
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Apple-style segmented control */}
      <div
        role="tablist"
        aria-label="Filter tasks"
        className="inline-flex w-fit rounded-xl bg-slate-200/65 p-1 dark:bg-white/8"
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
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`tabular-nums rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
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
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 sm:w-44 sm:flex-initial">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter tasks…"
            aria-label="Search tasks in list"
            className="w-full rounded-xl border border-slate-200/80 bg-white/80 py-1.5 pl-8 pr-7 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:focus:bg-slate-900"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <label className="relative inline-flex items-center">
          <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3 w-3 text-slate-400" />
          <select
            value={sortMode}
            onChange={(e) => onSortChange(e.target.value as SortMode)}
            aria-label="Sort tasks"
            className="appearance-none rounded-xl border border-slate-200/80 bg-white/80 py-1.5 pl-7 pr-6 text-xs font-medium text-slate-700 outline-none transition hover:bg-white focus:border-indigo-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <option value="manual">Manual order</option>
            <option value="dueDate">Due date</option>
            <option value="priority">Priority</option>
            <option value="created">Newest first</option>
          </select>
        </label>

        {canEdit && counts.done > 0 && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear completed</span>
          </button>
        )}
      </div>
    </div>
  );
}
