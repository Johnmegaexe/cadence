import { useCallback, useEffect, useRef, useState } from 'react';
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
import { PopoverShell } from './PopoverShell';
import { useDismiss } from '../hooks/useDismiss';
import { useIsMobileViewport } from '../hooks/useMediaQuery';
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
  const isMobile = useIsMobileViewport();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(list.name);
  const [colorOpen, setColorOpen] = useState(false);
  const colorWrapRef = useRef<HTMLDivElement>(null);
  const closeColor = useCallback(() => setColorOpen(false), []);

  // The swatch menu used to stay open until you hit the trigger again — on a
  // phone that reads as a stuck overlay. PopoverShell + useDismiss give it
  // outside-tap, Escape, and a draggable bottom sheet below `sm`.
  useDismiss(colorWrapRef, colorOpen, closeColor);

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

  /*
   * One colour well, rendered in one of two places: inline ahead of the title
   * with a mouse (a 16px dot is a fine target there), or as a 44px well parked
   * at the end of the identity row on a phone, where an inline dot would both
   * miss the thumb and steal taps from the title next to it.
   */
  const colorWell = (
    <div ref={colorWrapRef} className="relative shrink-0">
      <button
        type="button"
        disabled={!isOwner}
        onClick={() => setColorOpen((v) => !v)}
        aria-label="Change list color"
        aria-haspopup={isOwner ? 'menu' : undefined}
        aria-expanded={isOwner ? colorOpen : undefined}
        className={
          isMobile
            ? 'tap-scale flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200/80 bg-white/70 disabled:opacity-60 dark:border-white/10 dark:bg-white/5'
            : 'flex h-4 w-4 items-center justify-center rounded-full ring-2 ring-white transition hover:scale-110 disabled:cursor-default dark:ring-slate-900'
        }
        style={isMobile ? undefined : { backgroundColor: list.color }}
      >
        {isMobile && (
          <span
            className="h-5 w-5 rounded-full ring-2 ring-white dark:ring-slate-900"
            style={{ backgroundColor: list.color }}
          />
        )}
      </button>

      {isOwner && (
        <PopoverShell
          open={colorOpen}
          onClose={closeColor}
          anchorRef={colorWrapRef}
          title="List colors"
          align="left"
          width="w-auto"
        >
          <div
            role="menu"
            aria-label="List colors"
            className="grid grid-cols-4 justify-items-center gap-2 py-1 sm:flex sm:gap-1.5 sm:py-0"
          >
            {LIST_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  onChangeColor(c);
                  closeColor();
                }}
                aria-label={`Color ${c}`}
                className="flex h-11 w-11 items-center justify-center rounded-full transition hover:scale-110 sm:h-6 sm:w-6"
                style={{ backgroundColor: c }}
              >
                {list.color === c && (
                  <Check className="h-5 w-5 stroke-[3] text-white sm:h-3.5 sm:w-3.5" />
                )}
              </button>
            ))}
          </div>
        </PopoverShell>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Identity — momentum, name, counts */}
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <MomentumRing
          openCount={openCount}
          doneCount={doneCount}
          accentColor={list.color}
          size={isMobile ? 46 : 58}
        />

        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2 sm:flex-wrap">
            {!isMobile && colorWell}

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
                className="font-display w-full min-w-0 rounded-xl border border-indigo-400 bg-white px-3 py-1 text-2xl font-extrabold tracking-tight text-slate-900 outline-none ring-4 ring-indigo-500/15 sm:w-auto sm:min-w-[160px] sm:px-2.5 sm:py-0.5 sm:text-3xl dark:bg-slate-900 dark:text-white"
              />
            ) : (
              /*
               * `truncate` clips overflow, so `.touch-target`'s pseudo-element
               * would be cut off here — the tap area grows with padding instead,
               * and the matching negative margin keeps the row's metrics.
               */
              <button
                type="button"
                disabled={!isOwner}
                onClick={() => isOwner && setEditing(true)}
                title={isOwner ? 'Click to rename list' : undefined}
                className="font-display -my-1.5 min-w-0 truncate py-1.5 text-left text-2xl font-extrabold tracking-tight text-slate-900 transition hover:text-indigo-600 disabled:cursor-default disabled:hover:text-slate-900 sm:my-0 sm:py-0 sm:text-3xl dark:text-white dark:hover:text-indigo-300 dark:disabled:hover:text-white"
              >
                {list.name}
              </button>
            )}

            {list.isShared && (
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 ring-1 ring-inset ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30">
                {list.shareRole === 'viewer' ? <Eye className="h-3 w-3" /> : <Share2 className="h-3 w-3" />}
                {list.shareRole === 'viewer' ? 'View only' : 'Shared'}
              </span>
            )}
          </div>

          <p className="tabular-nums mt-0.5 text-[13px] font-medium text-slate-500 sm:text-xs dark:text-slate-400">
            {openCount} open · {doneCount} completed
          </p>
        </div>

        {isMobile && colorWell}
      </div>

      {/*
       * Actions. On a phone these are a thumb-height strip that scrolls to the
       * screen edge (the negative margin cancels the main area's gutter) rather
       * than wrapping into three ragged rows at 320px; `-my-1 py-1` keeps focus
       * rings from being clipped by the scroll container.
       */}
      <div className="no-scrollbar -mx-4 -my-1 flex items-center gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:my-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:py-0">
        {/* View switch: List vs Table */}
        <div
          role="group"
          aria-label="View layout"
          className="inline-flex shrink-0 rounded-xl bg-slate-200/65 p-1 dark:bg-white/8"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            aria-pressed={viewMode === 'list'}
            title="List view"
            className={`touch-target inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold transition sm:h-auto sm:px-2.5 sm:py-1.5 sm:text-xs ${
              viewMode === 'list'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <LayoutList className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
            <span>List</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('table')}
            aria-pressed={viewMode === 'table'}
            title="Table view"
            className={`touch-target inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold transition sm:h-auto sm:px-2.5 sm:py-1.5 sm:text-xs ${
              viewMode === 'table'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Table2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
            <span>Table</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onEnterFocus}
          title="Focus Mode (F)"
          className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-indigo-200/80 bg-indigo-50/80 px-3 text-[13px] font-semibold text-indigo-700 transition active:scale-[0.97] motion-reduce:active:scale-100 hover:bg-indigo-100 sm:h-auto sm:py-1.5 sm:text-xs sm:active:scale-100 dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25"
        >
          <Sparkles className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
          <span>Focus</span>
        </button>

        {isOwner && (
          <>
            <button
              type="button"
              onClick={onOpenShare}
              aria-label="Share list"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/80 px-3 text-[13px] font-semibold text-slate-700 transition active:scale-[0.97] motion-reduce:active:scale-100 hover:bg-white sm:h-auto sm:w-auto sm:py-1.5 sm:text-xs sm:active:scale-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Share2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              <span className="hidden sm:inline">Share</span>
            </button>

            <button
              type="button"
              onClick={onRequestDelete}
              aria-label={`Delete list ${list.name}`}
              title="Delete list"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 p-1.5 text-slate-500 transition active:scale-[0.97] motion-reduce:active:scale-100 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 sm:h-auto sm:w-auto sm:active:scale-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
            >
              <Trash2 className="h-4.5 w-4.5 sm:h-4 sm:w-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
