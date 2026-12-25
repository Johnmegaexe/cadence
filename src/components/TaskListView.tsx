import { useState } from 'react';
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
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { TaskRow } from './TaskRow';
import { EmptyListState } from './EmptyListState';
import type { FilterMode, TodoItem, UpdateItemPatch } from '../types/domain';

export function TaskListView({
  openItems,
  doneItems,
  totalInList,
  filter,
  canEdit,
  dragEnabled,
  onToggleDone,
  onUpdate,
  onDelete,
  onReorderOpen,
  onResetFilters,
  onOpenDetail,
}: {
  openItems: TodoItem[];
  doneItems: TodoItem[];
  totalInList: number;
  filter: FilterMode;
  canEdit: boolean;
  dragEnabled: boolean;
  onToggleDone: (item: TodoItem) => void;
  onUpdate: (itemId: string, patch: UpdateItemPatch) => void;
  onDelete: (itemId: string) => void;
  onReorderOpen: (orderedIds: string[]) => void;
  onResetFilters: () => void;
  onOpenDetail: (item: TodoItem) => void;
}) {
  const [completedOpen, setCompletedOpen] = useState(true);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = openItems.findIndex((i) => i.id === active.id);
    const newIndex = openItems.findIndex((i) => i.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(openItems, oldIndex, newIndex);
    onReorderOpen([...reordered.map((i) => i.id), ...doneItems.map((i) => i.id)]);
  };

  if (totalInList === 0) {
    return <EmptyListState variant="no-tasks" />;
  }

  if (openItems.length === 0 && doneItems.length === 0) {
    return <EmptyListState variant="no-filter-matches" onPrimaryAction={onResetFilters} />;
  }

  return (
    <div className="space-y-6">
      {/* Open Tasks */}
      {filter !== 'done' && (
        <section aria-label="Open tasks">
          {openItems.length === 0 ? (
            filter === 'all' && doneItems.length > 0 ? (
              <EmptyListState variant="all-done" />
            ) : (
              <EmptyListState variant="no-filter-matches" onPrimaryAction={onResetFilters} />
            )
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={openItems.map((i) => i.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2">
                  {openItems.map((item) => (
                    <TaskRow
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
                </div>
              </SortableContext>
            </DndContext>
          )}
        </section>
      )}

      {/* Completed Section (moved to bottom & visually distinct) */}
      {filter !== 'open' && doneItems.length > 0 && (
        <section aria-label="Completed tasks">
          <button
            type="button"
            onClick={() => setCompletedOpen((v) => !v)}
            className="mb-2.5 inline-flex items-center gap-1.5 rounded-lg px-1 py-1 text-xs font-semibold uppercase tracking-wider text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          >
            {completedOpen ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
            <span>Completed</span>
            <span className="tabular-nums rounded-full bg-slate-200/80 px-1.5 py-0.2 text-[10px] font-bold text-slate-600 dark:bg-white/10 dark:text-slate-300">
              {doneItems.length}
            </span>
          </button>

          {completedOpen && (
            <div className="space-y-2">
              {doneItems.map((item) => (
                <TaskRow
                  key={item.id}
                  item={item}
                  canEdit={canEdit}
                  dragEnabled={false}
                  onToggleDone={onToggleDone}
                  onUpdate={onUpdate}
                  onDelete={onDelete}
                  onOpenDetail={onOpenDetail}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
