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
    <div className="space-y-5 sm:space-y-6">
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
          {/* Disclosure: a full 44px strip on touch, the original quiet label at sm+.
              The negative margin keeps "Completed" optically aligned with the task
              cards despite the larger padding. */}
          <button
            type="button"
            onClick={() => setCompletedOpen((v) => !v)}
            aria-expanded={completedOpen}
            className="-ml-2 mb-1.5 inline-flex min-h-11 items-center gap-2 rounded-xl px-2 py-1 text-[13px] font-semibold uppercase tracking-wider text-slate-500 transition active:scale-[0.98] hover:text-slate-800 motion-reduce:transition-none sm:ml-0 sm:mb-2.5 sm:min-h-0 sm:gap-1.5 sm:rounded-lg sm:px-1 sm:py-1 sm:text-xs sm:active:scale-100 dark:text-slate-400 dark:hover:text-slate-200"
          >
            {completedOpen ? (
              <ChevronDown className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
            ) : (
              <ChevronRight className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
            )}
            <span>Completed</span>
            {/* `sm:py-0` restores the desktop look exactly: the previous `py-0.2`
                is off Tailwind v4's scale and emitted no padding at all. */}
            <span className="tabular-nums rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-bold text-slate-600 sm:px-1.5 sm:py-0 sm:text-[10px] dark:bg-white/10 dark:text-slate-300">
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
