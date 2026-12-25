import React, { useEffect, useRef, useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AlertCircle, Check, ChevronRight, GripVertical, NotebookPen, Pencil, Trash2 } from 'lucide-react';
import { DatePickerPopover } from './DatePickerPopover';
import { PriorityMenu } from './PriorityMenu';
import { isOverdue } from '../lib/dateUtils';
import type { Priority, TodoItem, UpdateItemPatch } from '../types/domain';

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
  const [swipeX, setSwipeX] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!editing) setDraft(item.title);
  }, [item.title, editing]);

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

  // Gentle horizontal swipe gestures on mobile touchscreens (isolated from drag handle)
  const onTouchStart = (e: React.TouchEvent) => {
    if (!canEdit || editing) return;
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

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative overflow-hidden rounded-2xl ${isDragging ? 'z-30 opacity-95' : ''}`}
    >
      {/* Mobile swipe reveal backgrounds */}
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
          transition: swipeX ? 'none' : 'transform 180ms ease-out',
        }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className={`group flex items-start gap-2.5 rounded-2xl border px-3 py-3 transition sm:items-center sm:px-3.5 ${
          isDragging
            ? 'scale-[1.01] border-indigo-400 bg-white shadow-2xl dark:bg-slate-800'
            : item.isDone
              ? 'border-transparent bg-slate-100/75 opacity-75 hover:opacity-95 dark:bg-white/[0.03]'
              : overdue
                ? 'border-rose-200/90 bg-white/95 shadow-xs hover:border-rose-300 dark:border-rose-500/30 dark:bg-slate-900/80'
                : 'border-slate-200/80 bg-white/92 shadow-xs hover:border-slate-300 hover:shadow-sm dark:border-white/8 dark:bg-slate-900/70 dark:hover:border-white/15'
        }`}
      >
        {/* Dedicated Drag Handle — touch-none ONLY here so vertical scroll works naturally */}
        {dragEnabled && canEdit && (
          <button
            type="button"
            data-drag-handle="true"
            {...attributes}
            {...listeners}
            aria-label={`Drag to reorder "${item.title}"`}
            className="mt-1 flex h-6 w-5 shrink-0 touch-none cursor-grab items-center justify-center rounded-md text-slate-300 transition hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing sm:mt-0 dark:text-slate-600 dark:hover:bg-white/10 dark:hover:text-slate-300"
          >
            <GripVertical className="h-4 w-4" />
          </button>
        )}

        {/* Tactile animated Checkbox — bigger hit area on touch */}
        <button
          type="button"
          disabled={!canEdit}
          onClick={() => onToggleDone(item)}
          role="checkbox"
          aria-checked={item.isDone}
          aria-label={item.isDone ? `Mark "${item.title}" as not done` : `Mark "${item.title}" as done`}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-90 sm:mt-0 sm:h-5 sm:w-5 disabled:cursor-default disabled:active:scale-100 ${
            item.isDone
              ? 'animate-check-pop border-emerald-500 bg-emerald-500 text-white'
              : item.priority === 'high'
                ? 'border-rose-400 hover:border-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/15'
                : 'border-slate-300 hover:border-indigo-500 hover:bg-indigo-50 dark:border-slate-600 dark:hover:border-indigo-400 dark:hover:bg-indigo-500/15'
          }`}
        >
          {item.isDone && (
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 sm:h-3 sm:w-3" fill="none" aria-hidden="true">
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

        {/* Task Title + Meta */}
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
              className="w-full rounded-lg border border-indigo-400 bg-white px-2 py-1 text-sm font-medium text-slate-900 outline-none ring-2 ring-indigo-500/15 dark:bg-slate-800 dark:text-white"
            />
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onOpenDetail(item)}
                title="Open task details"
                className={`min-w-0 flex-1 text-left text-sm font-medium leading-snug break-words transition ${
                  item.isDone
                    ? 'text-slate-400 line-through decoration-slate-400/80 dark:text-slate-500'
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

              {/* Rename affordance — appears on hover/focus on pointer devices */}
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

          {/* Mobile inline metadata row */}
          <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:hidden">
            {overdue && <AlertCircle className="h-3.5 w-3.5 text-rose-500" aria-label="Overdue" />}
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

        {/* Desktop metadata + actions */}
        <div className="hidden shrink-0 items-center gap-2 sm:flex">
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

          {canEdit && (
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              aria-label={`Delete task "${item.title}"`}
              className="rounded-lg p-1.5 text-slate-400 opacity-0 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:opacity-100 group-hover:opacity-100 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Mobile quick delete button */}
        {canEdit && (
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            aria-label={`Delete task "${item.title}"`}
            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition active:scale-90 hover:bg-rose-50 hover:text-rose-600 sm:hidden dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
