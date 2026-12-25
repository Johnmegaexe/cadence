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
import type { TodoList, ViewMode } from '../types/domain';

interface PaletteAction {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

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
        icon: <Plus className="h-4 w-4" />,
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
        icon: <Sparkles className="h-4 w-4" />,
        onSelect: () => {
          onClose();
          onEnterFocus();
        },
      },
      {
        id: 'view-toggle',
        group: 'View',
        label: viewMode === 'list' ? 'Switch to Table view' : 'Switch to List view',
        icon: viewMode === 'list' ? <Table2 className="h-4 w-4" /> : <LayoutList className="h-4 w-4" />,
        onSelect: () => {
          onSetViewMode(viewMode === 'list' ? 'table' : 'list');
          onClose();
        },
      },
      {
        id: 'theme-toggle',
        group: 'View',
        label: resolvedTheme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode',
        icon: resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />,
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
            className="h-2.5 w-2.5 rounded-full"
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
      className="fixed inset-0 z-[92] flex items-start justify-center bg-slate-950/40 px-4 pt-[12vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
    >
      <div
        className="glass-card animate-float-in w-full max-w-lg overflow-hidden rounded-3xl border border-white/70 shadow-2xl dark:border-white/10"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-slate-200/70 px-4 py-3.5 dark:border-white/10">
          <Search className="h-4.5 w-4.5 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder="Jump to a list, switch view, or run an action…"
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="soft-scroll max-h-80 overflow-y-auto p-2" role="listbox">
          {actions.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No matching commands found.
            </li>
          ) : (
            actions.map((action, idx) => (
              <li key={action.id} role="option" aria-selected={idx === activeIdx}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={action.onSelect}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left text-sm transition ${
                    idx === activeIdx
                      ? 'bg-indigo-500/12 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 dark:bg-white/10">
                      {action.icon}
                    </span>
                    <span className="font-medium">{action.label}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    {action.hint && (
                      <span className="tabular-nums text-xs text-slate-400">{action.hint}</span>
                    )}
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      {action.group}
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
