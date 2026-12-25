import { useEffect, useState } from 'react';
import {
  Check,
  Eye,
  LayoutList,
  Share2,
  Sparkles,
  Table2,
  Trash2,
} from 'lucide-react';
import { MomentumRing } from './MomentumRing';
import { LIST_COLORS, type TodoList, type ViewMode } from '../types/domain';

export function ListHeader({
  list,
  openCount,
  doneCount,
  viewMode,
  onViewModeChange,
  onRename,
  onChangeColor,
  onOpenShare,
  onRequestDelete,
  onEnterFocus,
}: {
  list: TodoList;
  openCount: number;
  doneCount: number;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onRename: (newName: string) => void;
  onChangeColor: (color: string) => void;
  onOpenShare: () => void;
  onRequestDelete: () => void;
  onEnterFocus: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(list.name);
  const [colorOpen, setColorOpen] = useState(false);

  useEffect(() => {
    setDraft(list.name);
    setEditing(false);
  }, [list.id, list.name]);

  const isOwner = !list.isShared;

  const commitRename = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== list.name) {
      onRename(trimmed);
    } else {
      setDraft(list.name);
    }
    setEditing(false);
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        <MomentumRing openCount={openCount} doneCount={doneCount} accentColor={list.color} size={58} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {/* Color picker trigger */}
            <div className="relative">
              <button
                type="button"
                disabled={!isOwner}
                onClick={() => setColorOpen((v) => !v)}
                aria-label="Change list color"
                className="flex h-4 w-4 items-center justify-center rounded-full ring-2 ring-white transition hover:scale-110 disabled:cursor-default dark:ring-slate-900"
                style={{ backgroundColor: list.color }}
              />
              {colorOpen && isOwner && (
                <div
                  role="menu"
                  aria-label="List colors"
                  className="animate-float-in absolute left-0 top-full z-40 mt-2 flex gap-1.5 rounded-2xl border border-slate-200/80 bg-white/95 p-2 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/95"
                >
                  {LIST_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        onChangeColor(c);
                        setColorOpen(false);
                      }}
                      aria-label={`Color ${c}`}
                      className="flex h-6 w-6 items-center justify-center rounded-full transition hover:scale-110"
                      style={{ backgroundColor: c }}
                    >
                      {list.color === c && <Check className="h-3.5 w-3.5 text-white stroke-[3]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {editing && isOwner ? (
              <input
                type="text"
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={commitRename}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitRename();
                  if (e.key === 'Escape') {
                    setDraft(list.name);
                    setEditing(false);
                  }
                }}
                aria-label="Rename list"
                className="font-display min-w-[160px] rounded-xl border border-indigo-400 bg-white px-2.5 py-0.5 text-2xl font-extrabold tracking-tight text-slate-900 outline-none ring-4 ring-indigo-500/15 sm:text-3xl dark:bg-slate-900 dark:text-white"
              />
            ) : (
              <button
                type="button"
                disabled={!isOwner}
                onClick={() => isOwner && setEditing(true)}
                title={isOwner ? 'Click to rename list' : undefined}
                className="font-display truncate text-left text-2xl font-extrabold tracking-tight text-slate-900 transition hover:text-indigo-600 disabled:cursor-default disabled:hover:text-slate-900 sm:text-3xl dark:text-white dark:hover:text-indigo-300 dark:disabled:hover:text-white"
              >
                {list.name}
              </button>
            )}

            {list.isShared && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 ring-1 ring-inset ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30">
                {list.shareRole === 'viewer' ? <Eye className="h-3 w-3" /> : <Share2 className="h-3 w-3" />}
                {list.shareRole === 'viewer' ? 'View only' : 'Shared'}
              </span>
            )}
          </div>

          <p className="tabular-nums mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            {openCount} open · {doneCount} completed
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2">
        {/* View switch: List vs Table */}
        <div
          role="group"
          aria-label="View layout"
          className="inline-flex rounded-xl bg-slate-200/65 p-1 dark:bg-white/8"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            aria-pressed={viewMode === 'list'}
            title="List view"
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
              viewMode === 'list'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <LayoutList className="h-3.5 w-3.5" />
            <span>List</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('table')}
            aria-pressed={viewMode === 'table'}
            title="Table view"
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
              viewMode === 'table'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Table2 className="h-3.5 w-3.5" />
            <span>Table</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onEnterFocus}
          title="Focus Mode (F)"
          className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200/80 bg-indigo-50/80 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Focus</span>
        </button>

        {isOwner && (
          <>
            <button
              type="button"
              onClick={onOpenShare}
              aria-label="Share list"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Share</span>
            </button>

            <button
              type="button"
              onClick={onRequestDelete}
              aria-label={`Delete list ${list.name}`}
              title="Delete list"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 p-1.5 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
