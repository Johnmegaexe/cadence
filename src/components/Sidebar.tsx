import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Download,
  GripVertical,
  Keyboard,
  LogOut,
  Moon,
  Plus,
  Search,
  Settings,
  Share2,
  Sun,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { CadenceLogo } from './BrandLogo';
import { UserAvatar } from './UserAvatar';
import { useScrollLock } from '../hooks/useDismiss';
import { usePrefersReducedMotion } from '../hooks/useMediaQuery';
import {
  LIST_COLORS,
  type AvatarAccentId,
  type TodoList,
  type UserProfile,
} from '../types/domain';
import { isDevMockEnabled } from '../lib/env';

/** Slide-in / slide-out duration of the mobile drawer. */
const DRAWER_MS = 240;
/** Past this much leftward travel a release closes the drawer… */
const SWIPE_CLOSE_PX = 72;
/** …or past this speed (px per ms) after any meaningful movement. */
const SWIPE_CLOSE_VELOCITY = 0.45;
/** Below this the gesture has no committed axis yet. */
const AXIS_LOCK_PX = 10;
/** Distance over which the backdrop fades out while the drawer is dragged. */
const BACKDROP_FADE_PX = 300;

function SortableListItem({
  list,
  active,
  openCount,
  onSelect,
  onRequestShare,
  onRequestDelete,
}: {
  list: TodoList;
  active: boolean;
  openCount: number;
  onSelect: () => void;
  onRequestShare: () => void;
  onRequestDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: list.id,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center gap-1 rounded-xl px-1 py-0.5 transition lg:px-1.5 lg:py-1.5 ${
        isDragging
          ? 'z-30 bg-white shadow-lg dark:bg-slate-800'
          : active
            ? 'bg-indigo-500/12 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200'
            : 'text-slate-700 hover:bg-slate-200/55 dark:text-slate-300 dark:hover:bg-white/6'
      }`}
    >
      {/*
       * Reordering is a pointer affordance: the handle is hidden on touch, where
       * a 16px-wide grab target would only steal taps and width from the row.
       */}
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Reorder list ${list.name}`}
        className="hidden h-6 w-4 shrink-0 touch-none cursor-grab items-center justify-center rounded text-slate-300 opacity-0 transition hover:text-slate-600 focus-visible:opacity-100 group-hover:opacity-100 lg:flex dark:text-slate-600 dark:hover:text-slate-300"
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={onSelect}
        className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-lg text-left text-[15px] font-medium lg:min-h-0 lg:text-sm"
      >
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white/80 dark:ring-slate-900"
          style={{ backgroundColor: list.color }}
          aria-hidden="true"
        />
        <span className="truncate">{list.name}</span>
      </button>

      <div className="flex shrink-0 items-center gap-0.5">
        {/*
         * Touch has no hover, so these stay on screen at 44px below `lg`; from
         * `lg` they return to the hover-revealed 12px icons.
         */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRequestShare();
          }}
          aria-label={`Share ${list.name}`}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/80 hover:text-indigo-600 lg:h-auto lg:w-auto lg:rounded-md lg:p-1 lg:hidden lg:group-hover:inline-flex dark:hover:bg-white/10 dark:hover:text-indigo-300"
        >
          <Share2 className="h-4 w-4 lg:h-3 lg:w-3" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRequestDelete();
          }}
          aria-label={`Delete ${list.name}`}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-100 hover:text-rose-600 lg:h-auto lg:w-auto lg:rounded-md lg:p-1 lg:hidden lg:group-hover:inline-flex dark:hover:bg-rose-500/20 dark:hover:text-rose-300"
        >
          <Trash2 className="h-4 w-4 lg:h-3 lg:w-3" />
        </button>
        <span
          className={`tabular-nums min-w-[1.35rem] shrink-0 rounded-full px-1.5 py-0.5 text-center text-[11px] font-semibold lg:group-hover:hidden ${
            active
              ? 'bg-indigo-500/15 text-indigo-700 dark:bg-indigo-400/25 dark:text-indigo-100'
              : 'bg-slate-200/70 text-slate-600 dark:bg-white/10 dark:text-slate-400'
          }`}
        >
          {openCount}
        </span>
      </div>
    </div>
  );
}

export function Sidebar({
  user,
  lists,
  activeListId,
  listCounts,
  creatingList,
  setCreatingList,
  onSelectList,
  onCreateList,
  onReorderLists,
  onRequestShare,
  onRequestDelete,
  onOpenCommandPalette,
  onOpenShortcuts,
  onInstallClick,
  showInstallButton,
  resolvedTheme,
  onToggleTheme,
  onSignOut,
  onOpenProfile,
  avatarAccent,
  mobileOpen,
  onCloseMobile,
}: {
  user: UserProfile;
  lists: TodoList[];
  activeListId: string | null;
  listCounts: Map<string, { open: number; done: number; total: number }>;
  creatingList: boolean;
  setCreatingList: (v: boolean) => void;
  onSelectList: (listId: string) => void;
  onCreateList: (name: string, color: string) => Promise<void>;
  onReorderLists: (orderedOwnedIds: string[]) => void;
  onRequestShare: (list: TodoList) => void;
  onRequestDelete: (list: TodoList) => void;
  onOpenCommandPalette: () => void;
  onOpenShortcuts: () => void;
  onInstallClick: () => void;
  showInstallButton: boolean;
  resolvedTheme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSignOut: () => void;
  onOpenProfile: () => void;
  avatarAccent: AvatarAccentId;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState<string>(LIST_COLORS[0]);
  const [submitting, setSubmitting] = useState(false);

  const ownedLists = lists.filter((l) => !l.isShared);
  const sharedLists = lists.filter((l) => l.isShared);

  useEffect(() => {
    if (!creatingList) {
      setNewName('');
      setNewColor(LIST_COLORS[ownedLists.length % LIST_COLORS.length]);
    }
  }, [creatingList, ownedLists.length]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = ownedLists.findIndex((l) => l.id === active.id);
    const newIndex = ownedLists.findIndex((l) => l.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    onReorderLists(arrayMove(ownedLists, oldIndex, newIndex).map((l) => l.id));
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    await onCreateList(trimmed, newColor);
    setSubmitting(false);
    setNewName('');
    setCreatingList(false);
  };

  /* ---------------------------------------------------------------- *
   * Mobile drawer: slide-in, swipe-left-to-close
   * ---------------------------------------------------------------- */

  const reducedMotion = usePrefersReducedMotion();
  /** Keeps the drawer in the DOM for the length of its exit animation. */
  const [drawerMounted, setDrawerMounted] = useState(false);
  /** False for the first frame (and while leaving) so the panel can slide. */
  const [drawerIn, setDrawerIn] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);

  const gestureStart = useRef<{ x: number; y: number } | null>(null);
  const gestureAxis = useRef<'none' | 'x' | 'y'>('none');
  const lastPoint = useRef({ x: 0, t: 0 });
  const velocity = useRef(0);
  const exitTimer = useRef<number | null>(null);

  useEffect(() => {
    if (exitTimer.current !== null) {
      window.clearTimeout(exitTimer.current);
      exitTimer.current = null;
    }

    if (mobileOpen) {
      setDragX(0);
      setDrawerMounted(true);
      if (reducedMotion) {
        setDrawerIn(true);
        return;
      }
      // Paint the panel off-canvas once, then transition it in.
      const frame = window.requestAnimationFrame(() => setDrawerIn(true));
      return () => window.cancelAnimationFrame(frame);
    }

    setDrawerIn(false);
    if (reducedMotion) {
      setDrawerMounted(false);
      return;
    }
    exitTimer.current = window.setTimeout(() => {
      exitTimer.current = null;
      setDrawerMounted(false);
    }, DRAWER_MS);
  }, [mobileOpen, reducedMotion]);

  useEffect(
    () => () => {
      if (exitTimer.current !== null) window.clearTimeout(exitTimer.current);
    },
    [],
  );

  /** True only during the exit animation, after the parent has closed it. */
  const drawerLeaving = drawerMounted && !mobileOpen;

  useScrollLock(drawerMounted);

  const endGesture = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      const committed = gestureAxis.current === 'x';
      const travelled = gestureStart.current ? event.clientX - gestureStart.current.x : 0;
      gestureStart.current = null;
      gestureAxis.current = 'none';
      try {
        event.currentTarget.releasePointerCapture?.(event.pointerId);
      } catch {
        // Already released (or never captured) — nothing to undo.
      }
      if (!committed) return;

      setDragging(false);
      const flicked = velocity.current < -SWIPE_CLOSE_VELOCITY && travelled < -16;
      if (travelled < -SWIPE_CLOSE_PX || flicked) {
        // Keep the offset: the panel carries on from where the finger left it
        // into the exit slide. The next open resets it.
        onCloseMobile();
        return;
      }
      setDragX(0);
    },
    [onCloseMobile],
  );

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (event.button > 0) return;
    gestureStart.current = { x: event.clientX, y: event.clientY };
    gestureAxis.current = 'none';
    lastPoint.current = { x: event.clientX, t: event.timeStamp };
    velocity.current = 0;
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const start = gestureStart.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (gestureAxis.current === 'none') {
      if (Math.abs(dx) < AXIS_LOCK_PX && Math.abs(dy) < AXIS_LOCK_PX) return;
      // Only a leftward, clearly horizontal drag takes over; anything else is
      // handed back to the list's own vertical scrolling.
      if (dx < 0 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        gestureAxis.current = 'x';
        setDragging(true);
        try {
          event.currentTarget.setPointerCapture?.(event.pointerId);
        } catch {
          // Pointer capture is a nicety; the gesture still works without it.
        }
      } else {
        gestureStart.current = null;
        return;
      }
    }

    const dt = event.timeStamp - lastPoint.current.t;
    if (dt > 0) {
      velocity.current = (event.clientX - lastPoint.current.x) / dt;
      lastPoint.current = { x: event.clientX, t: event.timeStamp };
    }
    setDragX(Math.min(0, dx));
  };

  const panelStyle: React.CSSProperties = {
    transform: drawerIn ? `translate3d(${Math.min(0, dragX)}px, 0, 0)` : 'translate3d(-100%, 0, 0)',
    transition:
      dragging || reducedMotion ? 'none' : `transform ${DRAWER_MS}ms cubic-bezier(0.32, 0.72, 0, 1)`,
  };

  const backdropStyle: React.CSSProperties = {
    opacity: drawerIn ? Math.max(0, 1 - Math.abs(Math.min(0, dragX)) / BACKDROP_FADE_PX) : 0,
    transition: dragging || reducedMotion ? 'none' : `opacity ${DRAWER_MS}ms ease-out`,
  };

  const content = (
    <div className="flex h-full min-h-0 flex-col">
      {/* Brand header */}
      <div className="pt-safe flex items-center justify-between gap-2 px-4 pb-3 lg:pt-5">
        <CadenceLogo size={30} showWordmark />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close menu"
          className="tap-scale -mr-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-200/70 hover:text-slate-700 lg:hidden dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-200"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {isDevMockEnabled && (
        <div className="mx-3 mb-2 rounded-xl border border-amber-300/70 bg-amber-50/90 px-2.5 py-1 text-center text-[11px] font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200">
          Local Preview Mode
        </div>
      )}

      {/* Command Palette Trigger */}
      <div className="px-2.5 pb-3 lg:px-3">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenCommandPalette();
          }}
          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white/75 px-3.5 py-2 text-[15px] font-medium text-slate-500 shadow-2xs transition hover:border-indigo-300 hover:text-slate-800 motion-safe:active:scale-[0.99] lg:min-h-0 lg:rounded-xl lg:px-3 lg:text-xs dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:border-white/20 dark:hover:text-slate-100"
        >
          <span className="inline-flex min-w-0 items-center gap-2">
            <Search className="h-4 w-4 shrink-0 lg:h-3.5 lg:w-3.5" />
            <span className="truncate">Search or jump…</span>
          </span>
          <kbd className="hidden rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500 lg:inline dark:border-white/10 dark:bg-white/10 dark:text-slate-300">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Lists scroll area */}
      <div className="soft-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 py-1 lg:px-3">
        <div className="mb-1 flex items-center justify-between px-2 lg:mb-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            My Lists
          </span>
          <button
            type="button"
            onClick={() => setCreatingList(true)}
            aria-label="New list"
            className="-mr-1.5 inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 transition hover:bg-indigo-100 hover:text-indigo-700 lg:mr-0 lg:h-5 lg:w-5 lg:rounded-md dark:text-slate-400 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-200"
          >
            <Plus className="h-5 w-5 stroke-[2.5] lg:h-3.5 lg:w-3.5" />
          </button>
        </div>

        {/* Inline list creator */}
        {creatingList && (
          <form
            onSubmit={handleCreateSubmit}
            className="animate-float-in mb-2 rounded-2xl border border-indigo-200 bg-white/95 p-2.5 shadow-sm dark:border-indigo-500/30 dark:bg-slate-800/90"
          >
            <input
              type="text"
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="List name…"
              aria-label="New list name"
              autoComplete="off"
              enterKeyHint="done"
              onKeyDown={(e) => {
                if (e.key === 'Escape') setCreatingList(false);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-base text-slate-900 outline-none focus:border-indigo-500 lg:rounded-lg lg:px-2.5 lg:py-1.5 lg:text-sm dark:border-white/10 dark:bg-slate-900 dark:text-white"
            />
            <div className="mt-2.5 flex flex-col gap-2 lg:mt-2 lg:flex-row lg:items-center lg:justify-between lg:gap-0">
              {/*
               * Six 44px swatches never fit a 320px drawer in a row, so they get
               * an edge-to-edge grid on touch and the original inline row at `lg`.
               */}
              <div className="grid grid-cols-6 lg:flex lg:items-center lg:gap-1">
                {LIST_COLORS.slice(0, 6).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewColor(c)}
                    aria-label={`Select color ${c}`}
                    className="flex h-11 w-full items-center justify-center rounded-xl lg:h-4 lg:w-4 lg:rounded-full"
                  >
                    <span
                      className={`block h-6 w-6 rounded-full transition lg:h-4 lg:w-4 ${
                        newColor === c
                          ? 'scale-110 ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-slate-800'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-end gap-1.5 lg:gap-1">
                <button
                  type="button"
                  onClick={() => setCreatingList(false)}
                  className="min-h-11 rounded-xl px-3 text-sm font-medium text-slate-500 hover:bg-slate-100 lg:min-h-0 lg:rounded-lg lg:px-2 lg:py-1 lg:text-[11px] dark:hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newName.trim() || submitting}
                  className="min-h-11 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-40 motion-safe:active:scale-[0.98] lg:min-h-0 lg:rounded-lg lg:px-2.5 lg:py-1 lg:text-[11px]"
                >
                  Add
                </button>
              </div>
            </div>
          </form>
        )}

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={ownedLists.map((l) => l.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-0.5">
              {ownedLists.map((list) => (
                <SortableListItem
                  key={list.id}
                  list={list}
                  active={activeListId === list.id}
                  openCount={listCounts.get(list.id)?.open ?? 0}
                  onSelect={() => {
                    onSelectList(list.id);
                    onCloseMobile();
                  }}
                  onRequestShare={() => onRequestShare(list)}
                  onRequestDelete={() => onRequestDelete(list)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {ownedLists.length === 0 && !creatingList && (
          <button
            type="button"
            onClick={() => setCreatingList(true)}
            className="mt-1 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-500 transition hover:border-indigo-400 hover:text-indigo-600 motion-safe:active:scale-[0.99] lg:min-h-0 lg:text-xs dark:border-white/15 dark:text-slate-400"
          >
            <Plus className="h-4 w-4 lg:h-3.5 lg:w-3.5" />
            New List
          </button>
        )}

        {/* Shared with me */}
        {sharedLists.length > 0 && (
          <div className="mt-5 lg:mt-6">
            <div className="mb-1 flex items-center gap-1.5 px-2 lg:mb-1.5">
              <Users className="h-3 w-3 text-slate-400" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Shared with me
              </span>
            </div>
            <div className="space-y-0.5">
              {sharedLists.map((list) => {
                const active = activeListId === list.id;
                const openCount = listCounts.get(list.id)?.open ?? 0;
                return (
                  <button
                    key={list.id}
                    type="button"
                    onClick={() => {
                      onSelectList(list.id);
                      onCloseMobile();
                    }}
                    className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[15px] font-medium transition lg:min-h-0 lg:text-sm ${
                      active
                        ? 'bg-sky-500/12 text-sky-700 dark:bg-sky-500/20 dark:text-sky-200'
                        : 'text-slate-700 hover:bg-slate-200/55 dark:text-slate-300 dark:hover:bg-white/6'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: list.color }}
                      />
                      <span className="truncate">{list.name}</span>
                    </span>
                    <span className="tabular-nums shrink-0 rounded-full bg-slate-200/70 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-400">
                      {openCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer tools & User profile */}
      <div className="pb-safe shrink-0 border-t border-slate-200/70 px-3 pt-3 dark:border-white/10">
        {!creatingList && ownedLists.length > 0 && (
          <button
            type="button"
            onClick={() => setCreatingList(true)}
            className="mb-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800 motion-safe:active:scale-[0.98] lg:min-h-0 lg:rounded-xl lg:text-xs dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            <Plus className="h-4 w-4 stroke-[2.5] lg:h-3.5 lg:w-3.5" />
            New list
          </button>
        )}

        <div className="mb-2 flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
            className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-200/60 hover:text-slate-900 lg:min-h-0 lg:text-xs dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4 lg:h-3.5 lg:w-3.5" />
            ) : (
              <Moon className="h-4 w-4 lg:h-3.5 lg:w-3.5" />
            )}
            <span>{resolvedTheme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          {/* A shortcut cheat-sheet is only useful where there is a keyboard */}
          <button
            type="button"
            onClick={onOpenShortcuts}
            aria-label="Keyboard shortcuts"
            title="Shortcuts (?)"
            className="hidden items-center justify-center rounded-xl px-2 py-1.5 text-slate-500 transition hover:bg-slate-200/60 hover:text-slate-900 lg:flex dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <Keyboard className="h-3.5 w-3.5" />
          </button>

          {showInstallButton && (
            <button
              type="button"
              onClick={onInstallClick}
              aria-label="Install app"
              title="Install Cadence app"
              className="flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 lg:min-h-0 lg:gap-1 lg:px-2 lg:text-[11px] dark:bg-indigo-500/20 dark:text-indigo-200"
            >
              <Download className="h-4 w-4 lg:h-3.5 lg:w-3.5" />
              <span>App</span>
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-1 rounded-2xl bg-slate-200/50 px-2 py-2 dark:bg-white/6">
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onOpenProfile();
            }}
            aria-label="Open profile settings"
            title="Profile & settings"
            className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-xl px-1 py-1 text-left transition hover:bg-white/70 motion-safe:active:scale-[0.99] lg:min-h-0 lg:px-0.5 lg:py-0.5 dark:hover:bg-white/8"
          >
            <UserAvatar user={user} accent={avatarAccent} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-slate-900 lg:text-xs dark:text-white">
                {user.displayName}
              </div>
              <div className="truncate text-xs text-slate-500 lg:text-[11px] dark:text-slate-400">
                {user.email}
              </div>
            </div>
            <Settings
              className="h-4 w-4 shrink-0 text-slate-400 lg:h-3.5 lg:w-3.5 dark:text-slate-500"
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl p-1.5 text-slate-500 transition hover:bg-white hover:text-rose-600 lg:h-auto lg:w-auto lg:rounded-lg dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="glass-surface hidden w-[268px] shrink-0 border-r border-slate-200/75 lg:flex lg:flex-col dark:border-white/8">
        {content}
      </aside>

      {/* Mobile slide-over drawer */}
      {drawerMounted && (
        <div
          className={`fixed inset-0 z-[70] flex lg:hidden ${
            drawerLeaving ? 'pointer-events-none' : ''
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          /* While it slides out it is neither interactive nor announced */
          aria-hidden={drawerLeaving || undefined}
        >
          <div
            className="absolute inset-0 bg-slate-950/45 backdrop-blur-xs"
            style={backdropStyle}
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          {/*
           * `touch-pan-y` lets the browser keep owning vertical scrolling while
           * handing every horizontal pointer move to the swipe-to-close gesture.
           */}
          <aside
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endGesture}
            onPointerCancel={endGesture}
            style={panelStyle}
            className="glass-surface relative z-10 flex h-full w-[min(90vw,21rem)] max-w-full touch-pan-y flex-col border-r border-slate-200/70 pl-[env(safe-area-inset-left)] shadow-2xl will-change-transform dark:border-white/10"
          >
            {content}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-1 top-1/2 h-10 w-1 -translate-y-1/2 rounded-full bg-slate-400/30 dark:bg-white/15"
            />
          </aside>
        </div>
      )}
    </>
  );
}
