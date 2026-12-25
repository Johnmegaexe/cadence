import React, { useEffect, useRef, useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AlertCircle, Check, ChevronRight, GripVertical, NotebookPen, Pencil, Trash2 } from 'lucide-react';
import { DatePickerPopover } from './DatePickerPopover';
import { PriorityMenu } from './PriorityMenu';
import { isOverdue } from '../lib/dateUtils';
import type { Priority, TodoItem, UpdateItemPatch } from '../types/domain';

/* ------------------------------------------------------------------ *
 * Swipe-to-act gesture
 * ------------------------------------------------------------------ */

/** Travel at which releasing commits the action. */
const SWIPE_COMMIT_PX = 84;
/** Extra travel the rubber band allows past the commit point (asymptotic). */
const SWIPE_RUBBER_PX = 52;
/** Movement before the gesture locks to an axis — below this it is still a tap. */
const SWIPE_LOCK_PX = 10;
const SWIPE_SETTLE_MS = 240;
const SWIPE_FLING_MS = 190;
/** How long a finished swipe swallows the browser's synthetic click. */
const SWIPE_CLICK_GUARD_MS = 420;

type SwipePhase = 'idle' | 'drag' | 'settle' | 'fling';

type SwipeState = {
  /** Current horizontal translation of the row, in px. */
  offset: number;
  /** Which action is revealed; kept through the settle so the colour can fade. */
  dir: -1 | 0 | 1;
  phase: SwipePhase;
  /** Transition duration for `offset`; 0 means "track the finger". */
  ms: number;
};

const SWIPE_IDLE: SwipeState = { offset: 0, dir: 0, phase: 'idle', ms: 0 };

type Gesture = {
  x: number;
  y: number;
  axis: 'pending' | 'x';
  offset: number;
  committed: boolean;
};

/**
 * Read per gesture instead of through `usePrefersReducedMotion()`: a long list
 * would otherwise hold one media-query subscription per row.
 */
function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** A short tick as the row crosses the commit point. No-op where unsupported. */
function hapticTick(): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(6);
  } catch {
    // Vibration is a nicety; a blocked or missing API must never break a swipe.
  }
}

/**
 * 1:1 up to the commit point, then an asymptotic resistance curve that can
 * never travel more than `SWIPE_RUBBER_PX` further — the row feels hinged
 * instead of simply clamped.
 */
function rubberBand(delta: number): number {
  const distance = Math.abs(delta);
  if (distance <= SWIPE_COMMIT_PX) return delta;
  const over = distance - SWIPE_COMMIT_PX;
  const damped = SWIPE_COMMIT_PX + (over * SWIPE_RUBBER_PX) / (over + SWIPE_RUBBER_PX);
  return delta < 0 ? -damped : damped;
}

export function TaskRow({
  item,
  canEdit,
  dragEnabled,
  onToggleDone,
  onUpdate,
  onDelete,
  onOpenDetail,
}: {
  item: TodoItem;
  canEdit: boolean;
  dragEnabled: boolean;
  onToggleDone: (item: TodoItem) => void;
  onUpdate: (itemId: string, patch: UpdateItemPatch) => void;
  onDelete: (itemId: string) => void;
  onOpenDetail: (item: TodoItem) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, disabled: !dragEnabled || !canEdit });

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(item.title);
  const [swipe, setSwipe] = useState<SwipeState>(SWIPE_IDLE);

  const rowRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const swipeTimer = useRef<number | null>(null);
  const clickGuard = useRef(false);
  const clickGuardTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!editing) setDraft(item.title);
  }, [item.title, editing]);

  useEffect(
    () => () => {
      if (swipeTimer.current !== null) window.clearTimeout(swipeTimer.current);
      if (clickGuardTimer.current !== null) window.clearTimeout(clickGuardTimer.current);
    },
    [],
  );

  const overdue = isOverdue(item.dueDate, item.isDone);

  const commitEdit = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== item.title) {
      onUpdate(item.id, { title: trimmed });
    } else {
      setDraft(item.title);
    }
    setEditing(false);
  };

  /* -------------------- gesture plumbing -------------------- */

  const clearSwipeTimer = () => {
    if (swipeTimer.current === null) return;
    window.clearTimeout(swipeTimer.current);
    swipeTimer.current = null;
  };

  /**
   * A finished swipe is followed by a synthetic `click` on whatever was under
   * the finger — without this, swiping a row from its checkbox would both
   * complete it and immediately toggle it back.
   */
  const guardNextClick = () => {
    clickGuard.current = true;
    if (clickGuardTimer.current !== null) window.clearTimeout(clickGuardTimer.current);
    clickGuardTimer.current = window.setTimeout(() => {
      clickGuardTimer.current = null;
      clickGuard.current = false;
    }, SWIPE_CLICK_GUARD_MS);
  };

  const settleSwipe = (dir: -1 | 0 | 1) => {
    clearSwipeTimer();
    if (prefersReducedMotion()) {
      setSwipe(SWIPE_IDLE);
      return;
    }
    setSwipe({ offset: 0, dir, phase: 'settle', ms: SWIPE_SETTLE_MS });
    swipeTimer.current = window.setTimeout(() => {
      swipeTimer.current = null;
      setSwipe(SWIPE_IDLE);
    }, SWIPE_SETTLE_MS);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    gesture.current = null;
    if (!canEdit || editing || isDragging) return;
    // A second finger means a pinch-zoom, which belongs to the browser.
    if (e.touches.length !== 1) return;
    // The reorder handle owns its own gesture (`touch-none`), so stay out of it.
    if ((e.target as HTMLElement).closest?.('[data-drag-handle="true"]')) return;
    clearSwipeTimer();
    const touch = e.touches[0];
    gesture.current = { x: touch.clientX, y: touch.clientY, axis: 'pending', offset: 0, committed: false };
  };

  const onTouchMove = (e: React.TouchEvent) => {
    const active = gesture.current;
    if (!active) return;
    if (e.touches.length !== 1) {
      gesture.current = null;
      settleSwipe(swipe.dir);
      return;
    }

    const touch = e.touches[0];
    const dx = touch.clientX - active.x;
    const dy = touch.clientY - active.y;

    if (active.axis === 'pending') {
      // Vertical panning belongs to the browser (`touch-action: pan-y`): hand
      // the gesture back the moment the finger reads as a scroll, and never
      // start moving the row for a tap that drifted a few pixels.
      if (Math.abs(dy) >= SWIPE_LOCK_PX && Math.abs(dy) > Math.abs(dx)) {
        gesture.current = null;
        return;
      }
      if (Math.abs(dx) < SWIPE_LOCK_PX) return;
      active.axis = 'x';
    }

    const offset = rubberBand(dx);
    const committed = Math.abs(offset) >= SWIPE_COMMIT_PX;
    if (committed !== active.committed) {
      active.committed = committed;
      if (committed) hapticTick();
    }
    active.offset = offset;
    setSwipe({ offset, dir: offset < 0 ? -1 : 1, phase: 'drag', ms: 0 });
  };

  const onTouchEnd = () => {
    const active = gesture.current;
    gesture.current = null;
    // Never locked to the horizontal axis → this was a tap or a scroll. A tap
    // landing mid-settle cancelled that settle's timer, so re-arm it.
    if (!active || active.axis !== 'x') {
      if (swipe.phase !== 'idle') settleSwipe(swipe.dir);
      return;
    }

    guardNextClick();
    const dir: -1 | 1 = active.offset < 0 ? -1 : 1;

    if (Math.abs(active.offset) < SWIPE_COMMIT_PX) {
      settleSwipe(dir);
      return;
    }

    if (dir > 0) {
      // Complete / reopen reads best as an instant flip, with the row springing
      // home underneath the checkbox animation.
      onToggleDone(item);
      settleSwipe(dir);
      return;
    }

    clearSwipeTimer();
    if (prefersReducedMotion()) {
      setSwipe(SWIPE_IDLE);
      onDelete(item.id);
      return;
    }

    // Carry the row off the screen first, so the deletion reads as the result
    // of the gesture rather than a row blinking out from under the finger.
    const travel = (rowRef.current?.offsetWidth ?? 480) + 56;
    setSwipe({ offset: -travel, dir, phase: 'fling', ms: SWIPE_FLING_MS });
    swipeTimer.current = window.setTimeout(() => {
      swipeTimer.current = null;
      setSwipe(SWIPE_IDLE);
      onDelete(item.id);
    }, SWIPE_FLING_MS);
  };

  const onTouchCancel = () => {
    const active = gesture.current;
    gesture.current = null;
    if (!active || active.axis !== 'x') {
      if (swipe.phase !== 'idle') settleSwipe(swipe.dir);
      return;
    }
    guardNextClick();
    settleSwipe(active.offset < 0 ? -1 : 1);
  };

  const onClickCapture = (e: React.MouseEvent) => {
    if (!clickGuard.current) return;
    clickGuard.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  /* -------------------- presentation -------------------- */

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const swiping = swipe.phase !== 'idle';
  const committed = Math.abs(swipe.offset) >= SWIPE_COMMIT_PX;

  const rowStyle: React.CSSProperties | undefined = swiping
    ? {
        transform: `translate3d(${swipe.offset}px, 0, 0)`,
        transition: swipe.ms ? `transform ${swipe.ms}ms cubic-bezier(0.32, 0.72, 0, 1)` : 'none',
        willChange: 'transform',
      }
    : undefined;

  // A sliding row has the action colour directly behind it, so its surface has
  // to turn fully opaque for the duration — the resting translucency would
  // otherwise tint the whole card green or red.
  const surfaceClass = isDragging
    ? 'scale-[1.01] border-indigo-400 bg-white shadow-2xl dark:bg-slate-800'
    : item.isDone
      ? swiping
        ? 'border-transparent bg-slate-100 dark:bg-slate-800'
        : 'border-transparent bg-slate-100/75 opacity-75 hover:opacity-95 dark:bg-white/[0.03]'
      : overdue
        ? `border-rose-200/90 shadow-xs hover:border-rose-300 dark:border-rose-500/30 ${
            swiping ? 'bg-white dark:bg-slate-900' : 'bg-white/95 dark:bg-slate-900/80'
          }`
        : `border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-sm dark:border-white/8 dark:hover:border-white/15 ${
            swiping ? 'bg-white dark:bg-slate-900' : 'bg-white/92 dark:bg-slate-900/70'
          }`;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative overflow-hidden rounded-2xl ${isDragging ? 'z-30 opacity-95' : ''}`}
    >
      {/* Swipe right — complete / reopen. Saturates and badges at the commit point. */}
      {swipe.dir > 0 && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 flex items-center justify-start pl-3.5 text-white transition duration-150 motion-reduce:transition-none ${
            committed ? 'bg-emerald-500 dark:bg-emerald-600' : 'bg-emerald-500/45 dark:bg-emerald-600/45'
          }`}
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition duration-150 motion-reduce:transition-none ${
              committed
                ? 'animate-check-pop scale-100 bg-white/25 ring-2 ring-white/60'
                : 'scale-75 bg-transparent'
            }`}
          >
            <Check className="h-5 w-5 stroke-[3]" />
          </span>
        </div>
      )}

      {/* Swipe left — delete. */}
      {swipe.dir < 0 && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 flex items-center justify-end pr-3.5 text-white transition duration-150 motion-reduce:transition-none ${
            committed ? 'bg-rose-500 dark:bg-rose-600' : 'bg-rose-500/45 dark:bg-rose-600/45'
          }`}
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition duration-150 motion-reduce:transition-none ${
              committed
                ? 'animate-check-pop scale-100 bg-white/25 ring-2 ring-white/60'
                : 'scale-75 bg-transparent'
            }`}
          >
            <Trash2 className="h-[18px] w-[18px]" />
          </span>
        </div>
      )}

      <div
        ref={rowRef}
        style={rowStyle}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchCancel}
        onClickCapture={onClickCapture}
        className={`group flex items-start gap-2.5 rounded-2xl border px-3 py-2.5 transition [touch-action:pan-y_pinch-zoom] sm:items-center sm:px-3.5 sm:py-3 ${surfaceClass}`}
      >
        {/* Dedicated drag handle. `touch-none` lives ONLY here, so the rest of the
            row still scrolls the page vertically — which is also why the handle is
            44px TALL but deliberately only 28px wide: its hit area is a strip the
            page cannot be scrolled from, and a 44px-wide one would swallow a sixth
            of a 320px screen. */}
        {dragEnabled && canEdit && (
          <button
            type="button"
            data-drag-handle="true"
            {...attributes}
            {...listeners}
            aria-label={`Drag to reorder "${item.title}"`}
            className="flex h-11 w-7 shrink-0 touch-none cursor-grab items-start justify-center rounded-md pt-1 text-slate-300 transition hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing sm:h-6 sm:w-5 sm:items-center sm:pt-0 dark:text-slate-600 dark:hover:bg-white/10 dark:hover:text-slate-300"
          >
            <GripVertical className="h-4 w-4" />
          </button>
        )}

        {/* Tactile animated checkbox — 28px on touch, with a 44px hit area. */}
        <button
          type="button"
          disabled={!canEdit}
          onClick={() => onToggleDone(item)}
          role="checkbox"
          aria-checked={item.isDone}
          aria-label={item.isDone ? `Mark "${item.title}" as not done` : `Mark "${item.title}" as done`}
          className={`touch-target -mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-90 sm:mt-0 sm:h-5 sm:w-5 disabled:cursor-default disabled:active:scale-100 ${
            item.isDone
              ? 'animate-check-pop border-emerald-500 bg-emerald-500 text-white'
              : item.priority === 'high'
                ? 'border-rose-400 hover:border-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/15'
                : 'border-slate-300 hover:border-indigo-500 hover:bg-indigo-50 dark:border-slate-600 dark:hover:border-indigo-400 dark:hover:bg-indigo-500/15'
          }`}
        >
          {item.isDone && (
            <svg viewBox="0 0 16 16" className="h-4 w-4 sm:h-3 sm:w-3" fill="none" aria-hidden="true">
              <path
                d="M3.5 8.5L6.5 11.5L12.5 5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-draw-check"
              />
            </svg>
          )}
        </button>

        {/* Task title + meta */}
        <div className="min-w-0 flex-1">
          {editing && canEdit ? (
            <input
              type="text"
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitEdit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitEdit();
                if (e.key === 'Escape') {
                  setDraft(item.title);
                  setEditing(false);
                }
              }}
              aria-label="Edit task title"
              className="w-full rounded-lg border border-indigo-400 bg-white px-2.5 py-2 text-base font-medium text-slate-900 outline-none ring-2 ring-indigo-500/15 sm:px-2 sm:py-1 sm:text-sm dark:bg-slate-800 dark:text-white"
            />
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onOpenDetail(item)}
                title="Open task details"
                className={`touch-target min-w-0 flex-1 break-words text-left text-[15px] font-medium leading-snug transition active:opacity-60 motion-reduce:transition-none sm:text-sm sm:active:opacity-100 ${
                  item.isDone
                    ? 'text-slate-400 line-through decoration-slate-400/80 dark:text-slate-500'
                    : 'text-slate-800 hover:text-indigo-700 dark:text-slate-100 dark:hover:text-indigo-300'
                }`}
              >
                {item.title}
              </button>

              {item.notes?.trim() && (
                <NotebookPen
                  className="h-4 w-4 shrink-0 text-slate-400 sm:h-3.5 sm:w-3.5 dark:text-slate-500"
                  aria-label="Has notes"
                />
              )}

              {/* Rename affordance — pointer devices only; phones rename in the
                  task detail modal, which the title button opens. */}
              {canEdit && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  aria-label={`Rename "${item.title}"`}
                  title="Rename task"
                  className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 opacity-0 transition hover:bg-indigo-50 hover:text-indigo-600 focus-visible:opacity-100 group-hover:opacity-100 sm:flex dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}

              <ChevronRight
                className="hidden h-3.5 w-3.5 shrink-0 text-slate-300 opacity-0 transition group-hover:opacity-100 sm:block dark:text-slate-600"
                aria-hidden="true"
              />
            </div>
          )}

          {/* Phone metadata row. The chips keep their small pill look but grow an
              invisible 44px hit area — the same trick `.touch-target` plays, reached
              through a descendant selector because the chips live in other files. */}
          <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-2 sm:hidden [&_button]:relative [&_button]:px-2.5 [&_button]:py-1.5 [&_button]:text-xs [&_button]:after:absolute [&_button]:after:inset-x-0 [&_button]:after:-inset-y-2 [&_button]:after:content-['']">
            {overdue && <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" aria-label="Overdue" />}
            <DatePickerPopover
              value={item.dueDate}
              isDone={item.isDone}
              disabled={!canEdit}
              compact
              align="left"
              onChange={(dueDate) => onUpdate(item.id, { dueDate })}
            />
            <PriorityMenu
              value={item.priority}
              disabled={!canEdit}
              compact
              align="left"
              onChange={(priority: Priority) => onUpdate(item.id, { priority })}
            />
          </div>
        </div>

        {/* Trailing accessories: desktop metadata, plus the delete action on
            every size. One button, so a task title resolves to one "Delete task". */}
        <div
          className={`shrink-0 items-center gap-2 self-center ${canEdit ? 'flex' : 'hidden sm:flex'}`}
        >
          <div className="hidden items-center gap-2 sm:flex">
            {overdue && <AlertCircle className="h-4 w-4 text-rose-500" aria-label="Overdue task" />}

            <PriorityMenu
              value={item.priority}
              disabled={!canEdit}
              showEmptyLabel={false}
              onChange={(priority: Priority) => onUpdate(item.id, { priority })}
            />

            <DatePickerPopover
              value={item.dueDate}
              isDone={item.isDone}
              disabled={!canEdit}
              compact
              onChange={(dueDate) => onUpdate(item.id, { dueDate })}
            />
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              aria-label={`Delete task "${item.title}"`}
              className="touch-target flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition active:scale-90 hover:bg-rose-50 hover:text-rose-600 sm:h-6.5 sm:w-6.5 sm:rounded-lg sm:opacity-0 sm:focus-visible:opacity-100 sm:group-hover:opacity-100 sm:active:scale-100 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
            >
              <Trash2 className="h-[18px] w-[18px] sm:h-3.5 sm:w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
