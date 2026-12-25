import React, { useEffect, useRef, useState } from 'react';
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
  AlertCircle,
  ArrowUpDown,
  Check,
  GripVertical,
  NotebookPen,
  Pencil,
  Trash2,
} from 'lucide-react';
import { DatePickerPopover } from './DatePickerPopover';
import { PriorityMenu } from './PriorityMenu';
import { EmptyListState } from './EmptyListState';
import { isOverdue } from '../lib/dateUtils';
import { useIsMobileViewport, usePrefersReducedMotion } from '../hooks/useMediaQuery';
import {
  PRIORITY_META,
  type SortMode,
  type TodoItem,
  type UpdateItemPatch,
} from '../types/domain';

function SortableTableRow({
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
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    disabled: !dragEnabled || !canEdit,
  });

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(item.title);

  useEffect(() => {
    if (!editing) setDraft(item.title);
  }, [item.title, editing]);

  const overdue = isOverdue(item.dueDate, item.isDone);

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== item.title) onUpdate(item.id, { title: trimmed });
    else setDraft(item.title);
    setEditing(false);
  };

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`group border-b border-slate-100 transition last:border-b-0 dark:border-white/5 ${
        isDragging
          ? 'relative z-30 bg-indigo-50/90 shadow-lg dark:bg-indigo-950/80'
          : item.isDone
            ? 'bg-slate-50/70 opacity-75 dark:bg-white/[0.02]'
            : overdue
              ? 'bg-rose-50/40 hover:bg-rose-50/70 dark:bg-rose-500/[0.04] dark:hover:bg-rose-500/[0.08]'
              : 'hover:bg-slate-50/80 dark:hover:bg-white/[0.03]'
      }`}
    >
      <td className="w-9 px-2 py-3 text-center">
        {dragEnabled && canEdit ? (
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Drag row "${item.title}"`}
            className="inline-flex h-6 w-6 touch-none cursor-grab items-center justify-center rounded-md text-slate-300 hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing dark:text-slate-600 dark:hover:bg-white/10 dark:hover:text-slate-300"
          >
            <GripVertical className="h-4 w-4" />
          </button>
        ) : null}
      </td>

      <td className="w-12 px-2 py-3 text-center">
        <button
          type="button"
          disabled={!canEdit}
          onClick={() => onToggleDone(item)}
          role="checkbox"
          aria-checked={item.isDone}
          aria-label={item.isDone ? `Mark "${item.title}" as not done` : `Mark "${item.title}" as done`}
          className={`inline-flex h-5 w-5 items-center justify-center rounded-full border-2 transition ${
            item.isDone
              ? 'border-emerald-500 bg-emerald-500 text-white'
              : 'border-slate-300 hover:border-indigo-500 dark:border-slate-600'
          }`}
        >
          {item.isDone && (
            <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
              <path
                d="M3.5 8.5L6.5 11.5L12.5 5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
      </td>

      {/*
        The task column only needs its roomy 220px floor once there is room for
        it: below `md` a 220px floor pushed the whole table past the viewport
        and forced a horizontal scroll on tablets.
      */}
      <td className="min-w-[10rem] px-3 py-3 md:min-w-[220px]">
        {editing && canEdit ? (
          <input
            type="text"
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit();
              if (e.key === 'Escape') {
                setDraft(item.title);
                setEditing(false);
              }
            }}
            className="w-full rounded-lg border border-indigo-400 bg-white px-2 py-1 text-base outline-none sm:text-sm dark:bg-slate-800 dark:text-white"
          />
        ) : (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onOpenDetail(item)}
              title="Open task details"
              className={`min-w-0 flex-1 text-left text-sm font-medium transition ${
                item.isDone
                  ? 'text-slate-400 line-through dark:text-slate-500'
                  : 'text-slate-800 hover:text-indigo-700 dark:text-slate-100 dark:hover:text-indigo-300'
              }`}
            >
              {item.title}
            </button>

            {item.notes?.trim() && (
              <NotebookPen
                className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500"
                aria-label="Has notes"
              />
            )}

            {canEdit && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                aria-label={`Rename "${item.title}"`}
                title="Rename task"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 opacity-0 transition hover:bg-indigo-50 hover:text-indigo-600 focus-visible:opacity-100 group-hover:opacity-100 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </td>

      <td className="w-28 px-3 py-3 md:w-32">
        <PriorityMenu
          value={item.priority}
          disabled={!canEdit}
          align="left"
          onChange={(priority) => onUpdate(item.id, { priority })}
        />
      </td>

      <td className="w-40 px-3 py-3">
        <div className="inline-flex items-center gap-1.5">
          {overdue && <AlertCircle className="h-3.5 w-3.5 text-rose-500" aria-label="Overdue" />}
          <DatePickerPopover
            value={item.dueDate}
            isDone={item.isDone}
            disabled={!canEdit}
            compact
            onChange={(dueDate) => onUpdate(item.id, { dueDate })}
          />
        </div>
      </td>

      <td className="w-12 px-3 py-3 text-right">
        {canEdit && (
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            aria-label={`Delete task "${item.title}"`}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </td>
    </tr>
  );
}

/**
 * The phone presentation of one table row: a stacked card inside a grouped
 * iOS-style surface.
 *
 * Layout is two bands — a title band (drag handle, 44px checkbox, wrapping
 * title that opens the detail sheet) and a meta tray (due date, priority,
 * delete). The tray stretches the full card width so the two dropdown chips
 * still fit side by side at 320px, and a child-scoped variant lifts those
 * chips to a 44px touch target without touching their own components.
 *
 * Renaming is deliberately absent here: on phones the pen is hidden and the
 * detail modal owns renaming (same split as the list view).
 */
function SortableTaskCard({
  item,
  canEdit,
  dragEnabled,
  reducedMotion,
  onToggleDone,
  onUpdate,
  onDelete,
  onOpenDetail,
}: {
  item: TodoItem;
  canEdit: boolean;
  dragEnabled: boolean;
  reducedMotion: boolean;
  onToggleDone: (item: TodoItem) => void;
  onUpdate: (itemId: string, patch: UpdateItemPatch) => void;
  onDelete: (itemId: string) => void;
  onOpenDetail: (item: TodoItem) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    disabled: !dragEnabled || !canEdit,
  });

  const [swipeX, setSwipeX] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const overdue = isOverdue(item.dueDate, item.isDone);
  const accentClass = PRIORITY_META[item.priority].dotClass;

  // Horizontal swipe gestures, mirroring TaskRow so both views feel the same.
  // The drag handle is excluded so reordering and swiping never fight.
  const onTouchStart = (e: React.TouchEvent) => {
    if (!canEdit) return;
    if ((e.target as HTMLElement).closest('[data-drag-handle="true"]')) return;
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const t = e.touches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(swipeX) < 6) {
      touchStart.current = null;
      return;
    }
    const clamped = Math.max(-110, Math.min(110, dx));
    if (Math.abs(clamped) > 10) setSwipeX(clamped);
  };

  const onTouchEnd = () => {
    if (swipeX > 72) {
      onToggleDone(item);
    } else if (swipeX < -72) {
      onDelete(item.id);
    }
    setSwipeX(0);
    touchStart.current = null;
  };

  const onTouchCancel = () => {
    setSwipeX(0);
    touchStart.current = null;
  };

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`relative overflow-hidden ${isDragging ? 'z-30 shadow-lg' : ''}`}
    >
      {/* Swipe reveal backgrounds */}
      {swipeX > 12 && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-start bg-emerald-500 pl-5 text-xs font-semibold text-white"
        >
          <Check className="mr-1.5 h-4 w-4 stroke-[3]" />
          {item.isDone ? 'Reopen' : 'Complete'}
        </div>
      )}
      {swipeX < -12 && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-end bg-rose-500 pr-5 text-xs font-semibold text-white"
        >
          Delete
          <Trash2 className="ml-1.5 h-4 w-4" />
        </div>
      )}

      <div
        style={{
          transform: swipeX ? `translateX(${swipeX}px)` : undefined,
          transition: swipeX || reducedMotion ? 'none' : 'transform 180ms ease-out',
        }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchCancel}
        className={`relative transition-colors ${
          isDragging
            ? 'bg-indigo-50/95 dark:bg-indigo-950/85'
            : item.isDone
              ? 'bg-slate-50/70 opacity-75 dark:bg-white/[0.02]'
              : overdue
                ? 'bg-rose-50/40 dark:bg-rose-500/[0.05]'
                : 'bg-transparent'
        }`}
      >
        {/* Priority accent rail — the colour the desktop badge carries */}
        {item.priority !== 'none' && !item.isDone && (
          <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-[3px] ${accentClass}`} />
        )}

        {/* Title band */}
        <div className="flex items-start gap-1.5 py-1 pl-2.5 pr-1.5">
          {dragEnabled && canEdit && (
            <button
              type="button"
              data-drag-handle="true"
              {...attributes}
              {...listeners}
              aria-label={`Drag to reorder "${item.title}"`}
              className="touch-target flex h-11 w-7 shrink-0 touch-none cursor-grab items-center justify-center rounded-lg text-slate-300 active:cursor-grabbing dark:text-slate-600"
            >
              <GripVertical className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            disabled={!canEdit}
            onClick={() => onToggleDone(item)}
            role="checkbox"
            aria-checked={item.isDone}
            aria-label={item.isDone ? `Mark "${item.title}" as not done` : `Mark "${item.title}" as done`}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full disabled:cursor-default ${
              canEdit ? 'tap-scale' : ''
            }`}
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition ${
                item.isDone
                  ? 'animate-check-pop border-emerald-500 bg-emerald-500 text-white'
                  : item.priority === 'high'
                    ? 'border-rose-400 dark:border-rose-400/80'
                    : 'border-slate-300 dark:border-slate-600'
              }`}
            >
              {item.isDone && (
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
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
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenDetail(item)}
            className={`line-clamp-4 min-h-11 min-w-0 flex-1 break-words rounded-lg px-1.5 py-3 text-left text-[15px] font-semibold leading-snug transition ${
              item.isDone
                ? 'text-slate-400 line-through decoration-slate-400/80 dark:text-slate-500'
                : 'text-slate-800 active:bg-slate-900/5 dark:text-slate-100 dark:active:bg-white/8'
            }`}
          >
            {item.title}
          </button>

          {item.notes?.trim() && (
            <NotebookPen
              className="mt-4 h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500"
              aria-label="Has notes"
            />
          )}
        </div>

        {/* Meta tray — due date, priority and delete, all thumb sized */}
        <div className="flex items-start gap-1 border-t border-slate-200/50 py-0.5 pl-1.5 pr-0.5 dark:border-white/[0.04]">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1 [&>div>button]:min-h-11 [&>div>button]:px-2.5 [&>div>button]:text-[12px]">
            {overdue && (
              <AlertCircle className="ml-1 h-3.5 w-3.5 shrink-0 text-rose-500" aria-label="Overdue" />
            )}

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
              onChange={(priority) => onUpdate(item.id, { priority })}
            />
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              aria-label={`Delete task "${item.title}"`}
              className="tap-scale flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:text-rose-600 dark:hover:text-rose-300"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

export function TaskTableView({
  items,
  totalInList,
  canEdit,
  dragEnabled,
  sortMode,
  onSortChange,
  onToggleDone,
  onUpdate,
  onDelete,
  onReorder,
  onResetFilters,
  onOpenDetail,
}: {
  items: TodoItem[];
  totalInList: number;
  canEdit: boolean;
  dragEnabled: boolean;
  sortMode: SortMode;
  onSortChange: (mode: SortMode) => void;
  onToggleDone: (item: TodoItem) => void;
  onUpdate: (itemId: string, patch: UpdateItemPatch) => void;
  onDelete: (itemId: string) => void;
  onReorder: (orderedIds: string[]) => void;
  onResetFilters: () => void;
  onOpenDetail: (item: TodoItem) => void;
}) {
  // Phones get stacked cards; `sm` and up keep the real <table>. jsdom reports
  // no match for max-width queries, so tests always see the table.
  const isMobile = useIsMobileViewport();
  const reducedMotion = usePrefersReducedMotion();
  const [cardDragActive, setCardDragActive] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(items, oldIndex, newIndex);
    onReorder(reordered.map((i) => i.id));
  };

  if (totalInList === 0) return <EmptyListState variant="no-tasks" />;
  if (items.length === 0) {
    return <EmptyListState variant="no-filter-matches" onPrimaryAction={onResetFilters} />;
  }

  const manualOrderHint = (
    <>
      Switch sorting back to <strong>Manual order</strong> to drag and reshuffle rows.
    </>
  );

  if (isMobile) {
    return (
      <div className="space-y-2.5">
        {/*
          The rounded surface clips its cards, which would also clip a card
          being dragged past the first or last row — so the clip is lifted for
          the duration of a drag.
        */}
        <div
          className={`glass-card rounded-3xl border border-slate-200/80 dark:border-white/10 ${
            cardDragActive ? '' : 'overflow-hidden'
          }`}
        >
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={() => setCardDragActive(true)}
            onDragCancel={() => setCardDragActive(false)}
            onDragEnd={(event) => {
              setCardDragActive(false);
              handleDragEnd(event);
            }}
          >
            <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
              {/* `role="list"` keeps VoiceOver's list semantics, which Safari
                  drops once `list-style: none` is applied. */}
              <ul
                role="list"
                aria-label="Tasks"
                className="divide-y divide-slate-200/70 dark:divide-white/[0.06]"
              >
                {items.map((item) => (
                  <SortableTaskCard
                    key={item.id}
                    item={item}
                    canEdit={canEdit}
                    dragEnabled={dragEnabled}
                    reducedMotion={reducedMotion}
                    onToggleDone={onToggleDone}
                    onUpdate={onUpdate}
                    onDelete={onDelete}
                    onOpenDetail={onOpenDetail}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        </div>

        {!dragEnabled && (
          <p className="rounded-2xl border border-slate-200/70 bg-slate-50/70 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-500 dark:border-white/5 dark:bg-white/[0.02] dark:text-slate-400">
            {manualOrderHint}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="glass-card overflow-hidden rounded-3xl border border-slate-200/80 dark:border-white/10">
      <div className="soft-scroll overflow-x-auto overscroll-x-contain">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                <th className="w-9 px-2 py-3" aria-label="Reorder" />
                <th className="w-12 px-2 py-3 text-center">Done</th>
                <th className="px-3 py-3">Task</th>
                <th className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => onSortChange(sortMode === 'priority' ? 'manual' : 'priority')}
                    className={`inline-flex items-center gap-1 transition hover:text-slate-900 dark:hover:text-white ${
                      sortMode === 'priority' ? 'text-indigo-600 dark:text-indigo-300' : ''
                    }`}
                  >
                    Priority
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => onSortChange(sortMode === 'dueDate' ? 'manual' : 'dueDate')}
                    className={`inline-flex items-center gap-1 transition hover:text-slate-900 dark:hover:text-white ${
                      sortMode === 'dueDate' ? 'text-indigo-600 dark:text-indigo-300' : ''
                    }`}
                  >
                    Due date
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="w-12 px-3 py-3 text-right" aria-label="Actions" />
              </tr>
            </thead>
            <SortableContext
              items={items.map((i) => i.id)}
              strategy={verticalListSortingStrategy}
            >
              <tbody>
                {items.map((item) => (
                  <SortableTableRow
                    key={item.id}
                    item={item}
                    canEdit={canEdit}
                    dragEnabled={dragEnabled}
                    onToggleDone={onToggleDone}
                    onUpdate={onUpdate}
                    onDelete={onDelete}
                    onOpenDetail={onOpenDetail}
                  />
                ))}
              </tbody>
            </SortableContext>
          </table>
        </DndContext>
      </div>
      {!dragEnabled && (
        <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-2 text-[11px] text-slate-500 dark:border-white/5 dark:bg-white/[0.02] dark:text-slate-400">
          {manualOrderHint}
        </div>
      )}
    </div>
  );
}
