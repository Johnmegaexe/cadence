import { Keyboard, X } from 'lucide-react';

const SHORTCUTS = [
  { keys: ['⌘', 'K'], label: 'Open Command Palette (also Ctrl+K)' },
  { keys: ['N'], label: 'Jump to Quick-Add task input' },
  { keys: ['F'], label: 'Enter Zen Focus Mode' },
  { keys: ['?'], label: 'Toggle keyboard shortcuts guide' },
  { keys: ['Esc'], label: 'Close dialogs, Focus Mode, or editing' },
];

export function ShortcutsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      onClick={onClose}
    >
      <div
        className="glass-card animate-float-in w-full max-w-md rounded-3xl border border-white/70 p-6 shadow-2xl dark:border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
              <Keyboard className="h-4.5 w-4.5" />
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Keyboard shortcuts
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="space-y-2">
          {SHORTCUTS.map((sc) => (
            <li
              key={sc.label}
              className="flex items-center justify-between rounded-2xl bg-slate-100/70 px-3.5 py-2.5 text-sm dark:bg-white/5"
            >
              <span className="text-slate-700 dark:text-slate-200">{sc.label}</span>
              <span className="flex items-center gap-1">
                {sc.keys.map((k) => (
                  <kbd
                    key={k}
                    className="rounded-lg border border-slate-300/80 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 shadow-xs dark:border-white/15 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {k}
                  </kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
          Tip: Drag any task using the grip handle with mouse, touch, or Space + Arrow keys.
        </p>
      </div>
    </div>
  );
}
