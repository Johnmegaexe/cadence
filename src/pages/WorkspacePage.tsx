import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Loader2, Menu, Moon, Search, Sun } from 'lucide-react';
import { Sidebar } from '../components/Sidebar';
import { ListHeader } from '../components/ListHeader';
import { QuickAddBar } from '../components/QuickAddBar';
import { FilterBar } from '../components/FilterBar';
import { TaskListView } from '../components/TaskListView';
import { TaskTableView } from '../components/TaskTableView';
import { EmptyListState } from '../components/EmptyListState';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ShareListModal } from '../components/ShareListModal';
import { FocusModeOverlay } from '../components/FocusModeOverlay';
import { CommandPalette } from '../components/CommandPalette';
import { PwaInstallModal } from '../components/PwaInstallModal';
import { ShortcutsModal } from '../components/ShortcutsModal';
import { MobileQuickAddDock } from '../components/MobileQuickAddDock';
import { TaskDetailModal } from '../components/TaskDetailModal';
import { ProfileSettingsModal } from '../components/ProfileSettingsModal';
import { UserAvatar } from '../components/UserAvatar';
import { CadenceLogo } from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useWorkspace } from '../hooks/useWorkspace';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { useAvatarAccent } from '../hooks/useAvatarAccent';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import {
  PRIORITY_META,
  type FilterMode,
  type Priority,
  type SortMode,
  type TodoItem,
  type TodoList,
  type ViewMode,
} from '../types/domain';

export function WorkspacePage() {
  const { user, signOut } = useAuth();
  const { mode: themeMode, resolvedTheme, setMode: setThemeMode, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const routeListId = /^\/app\/lists\/([^/]+)$/.exec(location.pathname)?.[1];
  const [selectedListId, setSelectedListId] = useState<string | null>(routeListId ?? null);
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    lists,
    items,
    listCounts,
    loading,
    error,
    reload,
    createList,
    updateList,
    deleteList,
    reorderLists,
    createItem,
    updateItem,
    deleteItem,
    clearCompleted,
    reorderItems,
  } = useWorkspace(user);

  const pwa = usePwaInstall();

  /*
   * Below 360px (iPhone SE, small Androids) the brand wordmark, the menu
   * button and the three trailing 44px controls no longer fit on one line, so
   * the mobile header drops the wordmark rather than letting the row overflow.
   */
  const roomForWordmark = useMediaQuery('(min-width: 360px)');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [creatingList, setCreatingList] = useState(false);
  const [filter, setFilter] = useState<FilterMode>('all');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    try {
      return (localStorage.getItem('cadence-view') as ViewMode) === 'table' ? 'table' : 'list';
    } catch {
      return 'list';
    }
  });
  const [sortMode, setSortMode] = useState<SortMode>('manual');

  const [listToDelete, setListToDelete] = useState<TodoList | null>(null);
  const [listToShare, setListToShare] = useState<TodoList | null>(null);
  const [focusOpen, setFocusOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [detailItemId, setDetailItemId] = useState<string | null>(null);
  const [avatarAccent, setAvatarAccent] = useAvatarAccent();

  const quickAddRef = useRef<HTMLInputElement | null>(null);
  const pendingListIdRef = useRef<string | null>(null);

  const handleSetViewMode = (next: ViewMode) => {
    setViewMode(next);
    try {
      localStorage.setItem('cadence-view', next);
    } catch {
      // ignore
    }
  };

  // Sync explicit selection with URL changes (e.g., browser back/forward)
  useEffect(() => {
    if (routeListId) {
      setSelectedListId(routeListId);
    }
  }, [routeListId]);

  const effectiveListId = selectedListId ?? routeListId ?? null;

  // Resolve active list directly (no stale memoization on rapid list create/switch)
  const activeList =
    lists.length === 0
      ? null
      : (effectiveListId ? lists.find((l) => l.id === effectiveListId) : undefined) ?? lists[0];

  const selectList = (id: string) => {
    setSelectedListId(id);
    navigate(`/app/lists/${id}`);
  };

  useEffect(() => {
    if (!effectiveListId) return;
    if (lists.some((l) => l.id === effectiveListId)) {
      if (pendingListIdRef.current === effectiveListId) {
        pendingListIdRef.current = null;
      }
      return;
    }
    // Wait briefly if this route ID was just created and state hasn't committed yet
    if (pendingListIdRef.current === effectiveListId) return;
    if (!loading && lists.length > 0) {
      setSelectedListId(lists[0].id);
      navigate(`/app/lists/${lists[0].id}`, { replace: true });
    }
  }, [loading, lists, effectiveListId, navigate]);

  /*
   * The inline quick-add bar is desktop-only, so on the phone — where the PWA
   * shortcut actually gets used — focusing it would silently do nothing. Fall
   * back to whatever composer is on screen, which below `md` is the dock.
   */
  const focusComposer = useCallback(() => {
    const inline = quickAddRef.current;
    // offsetParent is null while an ancestor is `display: none`.
    if (inline && inline.offsetParent !== null) {
      inline.focus();
      return;
    }
    document.querySelector<HTMLInputElement>('input[aria-label="Quick add task"]')?.focus();
  }, []);

  // Handle PWA shortcut query params (?action=new-task | ?action=focus)
  useEffect(() => {
    const action = searchParams.get('action');
    if (!action || loading) return;
    if (action === 'new-task') {
      window.setTimeout(focusComposer, 80);
    } else if (action === 'focus' && activeList) {
      setFocusOpen(true);
    }
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams, loading, activeList, focusComposer]);

  useKeyboardShortcuts({
    onCommandPalette: () => setPaletteOpen((v) => !v),
    onQuickAdd: focusComposer,
    onFocusMode: () => {
      if (activeList) setFocusOpen(true);
    },
    onHelp: () => setShortcutsOpen((v) => !v),
    onEscape: () => {
      setPaletteOpen(false);
      setShortcutsOpen(false);
      setInstallModalOpen(false);
      setFocusOpen(false);
      setListToShare(null);
      setListToDelete(null);
      setMobileMenuOpen(false);
      setDetailItemId(null);
      setProfileOpen(false);
    },
  });

  const activeItems = useMemo(() => {
    if (!activeList) return [];
    return items.filter((i) => i.listId === activeList.id);
  }, [items, activeList]);

  const sortedAndFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let pool = activeItems.filter((it) => {
      if (q && !it.title.toLowerCase().includes(q)) return false;
      return true;
    });

    if (sortMode === 'dueDate') {
      pool = [...pool].sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return a.position - b.position;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      });
    } else if (sortMode === 'priority') {
      pool = [...pool].sort((a, b) => {
        const diff = PRIORITY_META[b.priority].rank - PRIORITY_META[a.priority].rank;
        return diff !== 0 ? diff : a.position - b.position;
      });
    } else if (sortMode === 'created') {
      pool = [...pool].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } else {
      pool = [...pool].sort((a, b) => a.position - b.position);
    }

    const openItems = pool.filter((i) => !i.isDone);
    const doneItems = pool.filter((i) => i.isDone);

    const tableItems =
      filter === 'open' ? openItems : filter === 'done' ? doneItems : [...openItems, ...doneItems];

    return { openItems, doneItems, tableItems };
  }, [activeItems, search, sortMode, filter]);

  const counts = activeList
    ? (listCounts.get(activeList.id) ?? { open: 0, done: 0, total: 0 })
    : { open: 0, done: 0, total: 0 };

  const canEdit = activeList ? activeList.shareRole !== 'viewer' : false;
  const dragEnabled = sortMode === 'manual' && !search.trim() && canEdit;

  // Resolve the open task from live state so the modal reflects edits instantly
  const detailItem = detailItemId ? (items.find((i) => i.id === detailItemId) ?? null) : null;
  const detailList = detailItem ? (lists.find((l) => l.id === detailItem.listId) ?? null) : null;
  const detailCanEdit = detailList ? detailList.shareRole !== 'viewer' : false;

  // Close the detail modal if its task vanishes (deleted here or by a collaborator)
  useEffect(() => {
    if (detailItemId && !loading && !items.some((i) => i.id === detailItemId)) {
      setDetailItemId(null);
    }
  }, [detailItemId, items, loading]);

  const workspaceStats = useMemo(() => {
    let open = 0;
    let done = 0;
    for (const counts of listCounts.values()) {
      open += counts.open;
      done += counts.done;
    }
    return { lists: lists.length, open, done };
  }, [listCounts, lists.length]);

  const handleCreateList = async (name: string, color: string) => {
    const created = await createList(name, color);
    if (created) {
      pendingListIdRef.current = created.id;
      setSelectedListId(created.id);
      navigate(`/app/lists/${created.id}`);
    }
  };

  const handleConfirmDeleteList = async () => {
    if (!listToDelete) return;
    const deletedId = listToDelete.id;
    const remaining = lists.filter((l) => l.id !== deletedId);
    setListToDelete(null);
    const ok = await deleteList(deletedId);
    if (ok && activeList?.id === deletedId) {
      const nextId = remaining[0]?.id ?? null;
      setSelectedListId(nextId);
      navigate(nextId ? `/app/lists/${nextId}` : '/app', { replace: true });
    }
  };

  const handleToggleDone = (item: TodoItem) => {
    void updateItem(item.id, { isDone: !item.isDone });
  };

  const handleAddItem = async (payload: {
    title: string;
    dueDate: string | null;
    priority: Priority;
  }) => {
    if (!activeList) return;
    await createItem({
      listId: activeList.id,
      title: payload.title,
      dueDate: payload.dueDate,
      priority: payload.priority,
    });
  };

  const handleInstallClick = async () => {
    const outcome = await pwa.promptInstall();
    if (outcome === 'accepted') {
      showToast('Cadence installed to your device!', { tone: 'success' });
    } else if (outcome === 'ios-guide' || outcome === 'manual') {
      setInstallModalOpen(true);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  if (!user) return null;

  return (
    <div className="antigravity-mesh flex h-dvh w-full overflow-hidden">
      <Sidebar
        user={user}
        lists={lists}
        activeListId={activeList?.id ?? null}
        listCounts={listCounts}
        creatingList={creatingList}
        setCreatingList={setCreatingList}
        onSelectList={selectList}
        onCreateList={handleCreateList}
        onReorderLists={reorderLists}
        onRequestShare={(l) => setListToShare(l)}
        onRequestDelete={(l) => setListToDelete(l)}
        onOpenCommandPalette={() => setPaletteOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onInstallClick={handleInstallClick}
        showInstallButton={!pwa.isInstalled}
        resolvedTheme={resolvedTheme}
        onToggleTheme={toggleTheme}
        onSignOut={handleSignOut}
        onOpenProfile={() => setProfileOpen(true)}
        avatarAccent={avatarAccent}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/*
         * Mobile top header. It lives outside the scroll container, so it is
         * pinned by construction — the URL bar collapsing resizes <main>, not
         * this row, and nothing jumps. `pt-safe` clears the notch; the
         * `max(1rem, env(...))` gutters clear the ears in landscape.
         */}
        <header className="glass-surface pt-safe flex shrink-0 items-center justify-between gap-2 border-b border-slate-200/70 pb-2.5 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] lg:hidden dark:border-white/8">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open lists menu"
              className="tap-scale -ml-2.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-200/60 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <Menu className="h-5 w-5" />
            </button>
            {/* The wordmark is the first thing to go at 320px — the mark alone still brands the bar. */}
            <span className="flex min-w-0 items-center overflow-hidden">
              <CadenceLogo size={26} showWordmark={roomForWordmark} />
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open search and command palette"
              className="tap-scale flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-white/10"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="tap-scale flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-white/10"
            >
              {resolvedTheme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              aria-label="Open profile settings"
              className="tap-scale -mr-1.5 flex h-11 w-11 items-center justify-center rounded-full"
            >
              <UserAvatar user={user} accent={avatarAccent} size="sm" />
            </button>
          </div>
        </header>

        {/*
         * Main Workspace Canvas. `pb-safe-dock` reserves the quick-add dock's
         * height plus the home indicator below `md`, and decays to ordinary
         * breathing room above it, so the last task is never trapped.
         */}
        <main className="soft-scroll pb-safe-dock flex-1 overflow-y-auto overscroll-y-contain pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-5 sm:pl-[max(2rem,env(safe-area-inset-left))] sm:pr-[max(2rem,env(safe-area-inset-right))] sm:pt-8">
          <div className="mx-auto max-w-4xl space-y-4 sm:space-y-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-500 sm:py-24 dark:text-slate-400">
                <Loader2 className="mb-3 h-6 w-6 animate-spin text-indigo-500" />
                <p className="text-sm font-medium">Syncing your lists…</p>
              </div>
            ) : error ? (
              <div
                role="alert"
                className="glass-card flex flex-col items-center gap-3 rounded-3xl border border-rose-200/80 p-6 text-center sm:p-8 dark:border-rose-500/30"
              >
                <AlertCircle className="h-7 w-7 text-rose-500" />
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{error}</p>
                <button
                  type="button"
                  onClick={reload}
                  className="inline-flex h-11 items-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition active:scale-[0.97] motion-reduce:active:scale-100 hover:bg-slate-800 sm:h-auto sm:px-4 sm:py-2 sm:text-xs sm:active:scale-100 dark:bg-indigo-500"
                >
                  Retry
                </button>
              </div>
            ) : !activeList ? (
              <EmptyListState
                variant="no-lists"
                onPrimaryAction={() => {
                  setCreatingList(true);
                  setMobileMenuOpen(true);
                }}
              />
            ) : (
              <>
                <ListHeader
                  list={activeList}
                  openCount={counts.open}
                  doneCount={counts.done}
                  viewMode={viewMode}
                  onViewModeChange={handleSetViewMode}
                  onRename={(name) => void updateList(activeList.id, { name })}
                  onChangeColor={(color) => void updateList(activeList.id, { color })}
                  onOpenShare={() => setListToShare(activeList)}
                  onRequestDelete={() => setListToDelete(activeList)}
                  onEnterFocus={() => setFocusOpen(true)}
                />

                <div className="hidden md:block">
                  <QuickAddBar
                    inputRef={quickAddRef}
                    onAdd={handleAddItem}
                    disabled={!canEdit}
                  />
                </div>

                <FilterBar
                  filter={filter}
                  onFilterChange={setFilter}
                  search={search}
                  onSearchChange={setSearch}
                  sortMode={sortMode}
                  onSortChange={setSortMode}
                  counts={{ all: counts.total, open: counts.open, done: counts.done }}
                  canEdit={canEdit}
                  onClearCompleted={() => void clearCompleted(activeList.id)}
                />

                {viewMode === 'list' ? (
                  <TaskListView
                    openItems={sortedAndFiltered.openItems}
                    doneItems={sortedAndFiltered.doneItems}
                    totalInList={counts.total}
                    filter={filter}
                    canEdit={canEdit}
                    dragEnabled={dragEnabled}
                    onToggleDone={handleToggleDone}
                    onUpdate={(id, patch) => void updateItem(id, patch)}
                    onDelete={(id) => void deleteItem(id)}
                    onReorderOpen={(ids) => void reorderItems(activeList.id, ids)}
                    onOpenDetail={(item) => setDetailItemId(item.id)}
                    onResetFilters={() => {
                      setFilter('all');
                      setSearch('');
                    }}
                  />
                ) : (
                  <TaskTableView
                    items={sortedAndFiltered.tableItems}
                    totalInList={counts.total}
                    canEdit={canEdit}
                    dragEnabled={dragEnabled && filter === 'all'}
                    sortMode={sortMode}
                    onSortChange={setSortMode}
                    onToggleDone={handleToggleDone}
                    onUpdate={(id, patch) => void updateItem(id, patch)}
                    onDelete={(id) => void deleteItem(id)}
                    onReorder={(ids) => {
                      if (filter === 'all') void reorderItems(activeList.id, ids);
                    }}
                    onOpenDetail={(item) => setDetailItemId(item.id)}
                    onResetFilters={() => {
                      setFilter('all');
                      setSearch('');
                    }}
                  />
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {/* Ergonomic Mobile Bottom Quick-Add Dock */}
      {activeList && <MobileQuickAddDock onAdd={handleAddItem} disabled={!canEdit} />}

      {/* Modals & Signature Overlays */}
      <TaskDetailModal
        item={detailItem}
        list={detailList}
        canEdit={detailCanEdit}
        onUpdate={(id, patch) => void updateItem(id, patch)}
        onDelete={(id) => void deleteItem(id)}
        onClose={() => setDetailItemId(null)}
      />

      <ProfileSettingsModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={user}
        stats={workspaceStats}
        accent={avatarAccent}
        onAccentChange={setAvatarAccent}
        themeMode={themeMode}
        onThemeModeChange={setThemeMode}
        viewMode={viewMode}
        onViewModeChange={handleSetViewMode}
        showInstallButton={!pwa.isInstalled}
        onInstallClick={() => void handleInstallClick()}
        onSignOut={() => void handleSignOut()}
      />

      <ConfirmDialog
        open={Boolean(listToDelete)}
        title={`Delete "${listToDelete?.name ?? ''}"?`}
        description="This permanently removes the list and all tasks inside it. This action cannot be undone."
        confirmLabel="Delete list"
        onConfirm={() => void handleConfirmDeleteList()}
        onCancel={() => setListToDelete(null)}
      />

      <ShareListModal
        list={listToShare}
        open={Boolean(listToShare)}
        onClose={() => setListToShare(null)}
      />

      <FocusModeOverlay
        open={focusOpen}
        listName={activeList?.name ?? ''}
        openItems={activeItems.filter((i) => !i.isDone)}
        onComplete={(id) => void updateItem(id, { isDone: true })}
        onClose={() => setFocusOpen(false)}
      />

      <CommandPalette
        open={paletteOpen}
        lists={lists}
        listCounts={listCounts}
        viewMode={viewMode}
        resolvedTheme={resolvedTheme}
        onSelectList={selectList}
        onCreateList={() => {
          setCreatingList(true);
          setMobileMenuOpen(true);
        }}
        onSetViewMode={handleSetViewMode}
        onToggleTheme={toggleTheme}
        onEnterFocus={() => {
          if (activeList) setFocusOpen(true);
        }}
        onClose={() => setPaletteOpen(false)}
      />

      <PwaInstallModal
        open={installModalOpen}
        isIos={pwa.isIos}
        onClose={() => setInstallModalOpen(false)}
      />

      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  );
}
