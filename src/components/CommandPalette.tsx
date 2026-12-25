import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutList,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
  Table2,
  X,
} from 'lucide-react';
import { useIsMobileViewport } from '../hooks/useMediaQuery';
import { useScrollLock } from '../hooks/useDismiss';
import type { TodoList, ViewMode } from '../types/domain';

interface PaletteAction {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

/**
 * The full sentence is the right affordance on a wide input; on a phone it is
 * clipped mid-word, so the narrow layout gets its own shorter prompt.
 */
const PLACEHOLDER_WIDE = 'Jump to a list, switch view, or run an action…';
const PLACEHOLDER_NARROW = 'Search lists and actions…';

/**
 * Spotlight-style launcher.
 *
 * - Phones: a sheet pinned to the top edge of the screen. It grows with its
 *   results and stops at the top of the on-screen keyboard (the layer carries
 *   `kb-pad`, so the panel simply shrinks and the result list scrolls), which
 *   keeps the query field and the first matches visible while typing.
 * - Tablets & up: the centered floating card, unchanged, with arrow-key
 *   navigation.
 */
export function CommandPalette({
  open,
  lists,
  listCounts,
  viewMode,
  resolvedTheme,
  onSelectList,
  onCreateList,
  onSetViewMode,
  onToggleTheme,
  onEnterFocus,
  onClose,
}: {
  open: boolean;
  lists: TodoList[];
  listCounts: Map<string, { open: number; done: number; total: number }>;
  viewMode: ViewMode;
  resolvedTheme: 'light' | 'dark';
  onSelectList: (listId: string) => void;
  onCreateList: () => void;
  onSetViewMode: (mode: ViewMode) => void;
  onToggleTheme: () => void;
  onEnterFocus: () => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const isMobile = useIsMobileViewport();

  useScrollLock(open);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const actions = useMemo<PaletteAction[]>(() => {
    const quick: PaletteAction[] = [
      {
        id: 'new-list',
        group: 'Actions',
        label: 'Create new list',
        icon: <Plus className="h-4.5 w-4.5 sm:h-4 sm:w-4" />,
        onSelect: () => {
          onClose();
          onCreateList();
        },
      },
      {
        id: 'focus-mode',
        group: 'Actions',
        label: 'Enter Zen Focus Mode',
        hint: 'F',
        icon: <Sparkles className="h-4.5 w-4.5 sm:h-4 sm:w-4" />,
        onSelect: () => {
          onClose();
          onEnterFocus();
        },
      },
      {
        id: 'view-toggle',
        group: 'View',
        label: viewMode === 'list' ? 'Switch to Table view' : 'Switch to List view',
        icon:
          viewMode === 'list' ? (
            <Table2 className="h-4.5 w-4.5 sm:h-4 sm:w-4" />
          ) : (
            <LayoutList className="h-4.5 w-4.5 sm:h-4 sm:w-4" />
          ),
        onSelect: () => {
          onSetViewMode(viewMode === 'list' ? 'table' : 'list');
          onClose();
        },
      },
      {
        id: 'theme-toggle',
        group: 'View',
        label: resolvedTheme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode',
        icon:
          resolvedTheme === 'dark' ? (
            <Sun className="h-4.5 w-4.5 sm:h-4 sm:w-4" />
          ) : (
            <Moon className="h-4.5 w-4.5 sm:h-4 sm:w-4" />
          ),
        onSelect: () => {
          onToggleTheme();
          onClose();
        },
      },
    ];

    const listItems: PaletteAction[] = lists.map((l) => {
      const c = listCounts.get(l.id)?.open ?? 0;
      return {
        id: `list-${l.id}`,
        group: 'Lists',
        label: l.name,
        hint: `${c} open`,
        icon: (
          <span
            className="h-3 w-3 rounded-full sm:h-2.5 sm:w-2.5"
            style={{ backgroundColor: l.color }}
          />
        ),
        onSelect: () => {
          onSelectList(l.id);
          onClose();
        },
      };
    });

    const all = [...quick, ...listItems];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (a) =>
        a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q),
    );
  }, [
    lists,
    listCounts,
    viewMode,
    resolvedTheme,
    query,
    onClose,
    onCreateList,
    onEnterFocus,
    onSetViewMode,
    onToggleTheme,
    onSelectList,
  ]);

  // Arrowing past the fold must bring the row with it — the result list is a
  // scroll container on every viewport.
  useEffect(() => {
    if (!open) return;
    const row = listRef.current?.querySelector<HTMLElement>(`[data-row-index="${activeIdx}"]`);
    // `scrollIntoView` is not implemented in jsdom.
    row?.scrollIntoView?.({ block: 'nearest' });
  }, [open, activeIdx]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(actions.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && actions[activeIdx]) {
      e.preventDefault();
      actions[activeIdx].onSelect();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div
      className="kb-pad fixed inset-0 z-[92] flex flex-col items-center bg-slate-950/40 backdrop-blur-sm sm:px-4 sm:pt-[12dvh]"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
    >
      <div
        className="glass-card animate-float-in flex w-full min-h-0 flex-col overflow-hidden rounded-b-[28px] border border-white/70 shadow-2xl sm:max-w-lg sm:rounded-3xl dark:border-white/10"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Query row — `pt-safe` clears the notch when the sheet is flush with the top edge */}
        <div className="pt-safe flex shrink-0 items-center gap-2.5 border-b border-slate-200/70 px-3 pb-2 sm:gap-3 sm:px-4 sm:pb-3.5 sm:pt-3.5 dark:border-white/10">
          <Search className="h-5 w-5 shrink-0 text-slate-400 sm:h-4.5 sm:w-4.5" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder={isMobile ? PLACEHOLDER_NARROW : PLACEHOLDER_WIDE}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="go"
            className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-slate-900 outline-none placeholder:text-slate-400 sm:py-0 sm:text-sm dark:text-white"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="-mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 active:scale-95 sm:mr-0 sm:h-6 sm:w-6 sm:rounded-lg sm:active:scale-100 dark:hover:bg-white/10 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5 sm:h-4 sm:w-4" />
          </button>
        </div>

        <ul
          ref={listRef}
          className="soft-scroll pb-safe min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pt-2 sm:max-h-80 sm:pb-2"
          role="listbox"
        >
          {actions.length === 0 ? (
            <li className="px-4 py-10 text-center text-sm text-slate-500 sm:py-8 dark:text-slate-400">
              No matching commands found.
            </li>
          ) : (
            actions.map((action, idx) => (
              <li key={action.id} role="option" aria-selected={idx === activeIdx}>
                <button
                  type="button"
                  data-row-index={idx}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={action.onSelect}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-2xl px-3 py-2 text-left text-sm transition active:scale-[0.99] sm:min-h-0 sm:px-3.5 sm:py-2.5 sm:active:scale-100 ${
                    idx === activeIdx
                      ? 'bg-indigo-500/12 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5'
                  }`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 sm:h-6 sm:w-6 sm:rounded-lg dark:bg-white/10">
                    {action.icon}
                  </span>
                  {/* Stacks label over metadata on a phone, single row from `sm` */}
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                    <span className="truncate text-[15px] font-medium sm:text-sm">
                      {action.label}
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      {action.hint && (
                        <span className="tabular-nums text-xs text-slate-400">{action.hint}</span>
                      )}
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        {action.group}
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
