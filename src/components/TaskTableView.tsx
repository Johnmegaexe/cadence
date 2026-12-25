import React, { useEffect, useState } from 'react';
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
import { AlertCircle, ArrowUpDown, GripVertical, NotebookPen, Pencil, Trash2 } from 'lucide-react';
import { DatePickerPopover } from './DatePickerPopover';
import { PriorityMenu } from './PriorityMenu';
import { EmptyListState } from './EmptyListState';
import { isOverdue } from '../lib/dateUtils';
import type { SortMode, TodoItem, UpdateItemPatch } from '../types/domain';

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

      <td className="min-w-[220px] px-3 py-3">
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
            className="w-full rounded-lg border border-indigo-400 bg-white px-2 py-1 text-sm outline-none dark:bg-slate-800 dark:text-white"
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

      <td className="w-32 px-3 py-3">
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

  return (
    <div className="glass-card overflow-hidden rounded-3xl border border-slate-200/80 dark:border-white/10">
      <div className="soft-scroll overflow-x-auto">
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
          Switch sorting back to <strong>Manual order</strong> to drag and reshuffle rows.
        </div>
      )}
    </div>
  );
}
