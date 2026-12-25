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
import {
  LIST_COLORS,
  type AvatarAccentId,
  type TodoList,
  type UserProfile,
} from '../types/domain';
import { isDevMockEnabled } from '../lib/env';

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
      className={`group flex items-center gap-1 rounded-xl px-1.5 py-1.5 transition ${
        isDragging
          ? 'z-30 bg-white shadow-lg dark:bg-slate-800'
          : active
            ? 'bg-indigo-500/12 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200'
            : 'text-slate-700 hover:bg-slate-200/55 dark:text-slate-300 dark:hover:bg-white/6'
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Reorder list ${list.name}`}
        className="flex h-6 w-4 shrink-0 touch-none cursor-grab items-center justify-center rounded text-slate-300 opacity-0 transition hover:text-slate-600 focus-visible:opacity-100 group-hover:opacity-100 dark:text-slate-600 dark:hover:text-slate-300"
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={onSelect}
        className="flex min-w-0 flex-1 items-center gap-2.5 text-left text-sm font-medium"
      >
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white/80 dark:ring-slate-900"
          style={{ backgroundColor: list.color }}
          aria-hidden="true"
        />
        <span className="truncate">{list.name}</span>
      </button>

      <div className="flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRequestShare();
          }}
          aria-label={`Share ${list.name}`}
          className="hidden rounded-md p-1 text-slate-400 hover:bg-white/80 hover:text-indigo-600 group-hover:inline-flex dark:hover:bg-white/10 dark:hover:text-indigo-300"
        >
          <Share2 className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRequestDelete();
          }}
          aria-label={`Delete ${list.name}`}
          className="hidden rounded-md p-1 text-slate-400 hover:bg-rose-100 hover:text-rose-600 group-hover:inline-flex dark:hover:bg-rose-500/20 dark:hover:text-rose-300"
        >
          <Trash2 className="h-3 w-3" />
        </button>
        <span
          className={`tabular-nums min-w-[1.35rem] rounded-full px-1.5 py-0.5 text-center text-[11px] font-semibold group-hover:hidden ${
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

  const content = (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <div className="flex items-center justify-between px-4 pb-3 pt-5">
        <CadenceLogo size={30} showWordmark />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close menu"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 lg:hidden dark:hover:bg-white/10 dark:hover:text-slate-200"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      </div>

      {isDevMockEnabled && (
        <div className="mx-3 mb-2 rounded-xl border border-amber-300/70 bg-amber-50/90 px-2.5 py-1 text-center text-[11px] font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200">
          Local Preview Mode
        </div>
      )}

      {/* Command Palette Trigger */}
      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenCommandPalette();
          }}
          className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-white/75 px-3 py-2 text-xs font-medium text-slate-500 shadow-2xs transition hover:border-indigo-300 hover:text-slate-800 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:border-white/20 dark:hover:text-slate-100"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            Search or jump…
          </span>
          <kbd className="hidden rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500 sm:inline dark:border-white/10 dark:bg-white/10 dark:text-slate-300">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Lists scroll area */}
      <div className="soft-scroll flex-1 overflow-y-auto px-3 py-1">
        <div className="mb-1.5 flex items-center justify-between px-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            My Lists
          </span>
          <button
            type="button"
            onClick={() => setCreatingList(true)}
            aria-label="New list"
            className="inline-flex h-5 w-5 items-center justify-center rounded-md text-slate-500 transition hover:bg-indigo-100 hover:text-indigo-700 dark:text-slate-400 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-200"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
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
              onKeyDown={(e) => {
                if (e.key === 'Escape') setCreatingList(false);
              }}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-white"
            />
            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center gap-1">
                {LIST_COLORS.slice(0, 6).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewColor(c)}
                    aria-label={`Select color ${c}`}
                    className={`h-4 w-4 rounded-full transition ${
                      newColor === c ? 'scale-110 ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-slate-800' : 'opacity-75 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setCreatingList(false)}
                  className="rounded-lg px-2 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newName.trim() || submitting}
                  className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-40"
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
            className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-500 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-white/15 dark:text-slate-400"
          >
            <Plus className="h-3.5 w-3.5" />
            New List
          </button>
        )}

        {/* Shared with me */}
        {sharedLists.length > 0 && (
          <div className="mt-6">
            <div className="mb-1.5 flex items-center gap-1.5 px-2">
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
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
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
                    <span className="tabular-nums rounded-full bg-slate-200/70 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-400">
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
      <div className="border-t border-slate-200/70 p-3 dark:border-white/10">
        {!creatingList && ownedLists.length > 0 && (
          <button
            type="button"
            onClick={() => setCreatingList(true)}
            className="mb-2 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            New list
          </button>
        )}

        <div className="mb-2 flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            {resolvedTheme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{resolvedTheme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenShortcuts}
            aria-label="Keyboard shortcuts"
            title="Shortcuts (?)"
            className="flex items-center justify-center rounded-xl px-2 py-1.5 text-slate-500 transition hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <Keyboard className="h-3.5 w-3.5" />
          </button>

          {showInstallButton && (
            <button
              type="button"
              onClick={onInstallClick}
              aria-label="Install app"
              title="Install Cadence app"
              className="flex items-center justify-center gap-1 rounded-xl bg-indigo-50 px-2 py-1.5 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-500/20 dark:text-indigo-200"
            >
              <Download className="h-3.5 w-3.5" />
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
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-0.5 py-0.5 text-left transition hover:bg-white/70 active:scale-[0.99] dark:hover:bg-white/8"
          >
            <UserAvatar user={user} accent={avatarAccent} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                {user.displayName}
              </div>
              <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {user.email}
              </div>
            </div>
            <Settings className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="shrink-0 rounded-lg p-1.5 text-slate-500 transition hover:bg-white hover:text-rose-600 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-rose-300"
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
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[70] flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="glass-surface relative z-10 flex h-full w-[82vw] max-w-[300px] flex-col border-r border-slate-200/70 shadow-2xl dark:border-white/10">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
