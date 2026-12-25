import { Info, Keyboard } from 'lucide-react';
import { ModalBody, ModalHeader, ModalShell } from './ModalShell';

const SHORTCUTS = [
  { keys: ['⌘', 'K'], label: 'Open Command Palette (also Ctrl+K)' },
  { keys: ['N'], label: 'Jump to Quick-Add task input' },
  { keys: ['F'], label: 'Enter Zen Focus Mode' },
  { keys: ['?'], label: 'Toggle keyboard shortcuts guide' },
  { keys: ['Esc'], label: 'Close dialogs, Focus Mode, or editing' },
];

/**
 * Keyboard shortcut reference.
 *
 * On a phone this is reference material rather than something you can act on,
 * so each row stacks — full-width label, keys underneath — instead of squeezing
 * a long description and a row of kbd pills onto one 320px line.
 */
export function ShortcutsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;

  return (
    <ModalShell open={open} onClose={onClose} ariaLabel="Keyboard shortcuts" maxWidth="sm:max-w-md">
      <ModalHeader
        onClose={onClose}
        closeLabel="Close shortcuts"
        title="Keyboard shortcuts"
        icon={
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-600 sm:h-9 sm:w-9 sm:rounded-xl dark:text-indigo-300">
            <Keyboard className="h-5 w-5 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
          </div>
        }
      />

      <ModalBody>
        <p className="mb-3 flex items-start gap-2 rounded-2xl bg-indigo-50/80 px-3.5 py-3 text-[13px] leading-relaxed text-indigo-900 sm:hidden dark:bg-indigo-500/10 dark:text-indigo-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            These apply when Cadence runs on a computer, or on a tablet with a hardware keyboard.
          </span>
        </p>

        <ul className="space-y-2">
          {SHORTCUTS.map((sc) => (
            <li
              key={sc.label}
              className="rounded-2xl bg-slate-100/70 px-3.5 py-3 sm:flex sm:items-center sm:justify-between sm:gap-3 sm:py-2.5 dark:bg-white/5"
            >
              <span className="block text-[15px] leading-snug text-slate-700 sm:min-w-0 sm:text-sm dark:text-slate-200">
                {sc.label}
              </span>
              <span className="mt-2 flex flex-wrap items-center gap-1.5 sm:mt-0 sm:shrink-0 sm:gap-1">
                {sc.keys.map((k) => (
                  <kbd
                    key={k}
                    className="inline-flex min-w-9 items-center justify-center rounded-lg border border-slate-300/80 bg-white px-2 py-1 font-mono text-xs font-semibold text-slate-700 shadow-xs sm:min-w-0 sm:py-0.5 sm:text-[11px] dark:border-white/15 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {k}
                  </kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-[13px] leading-relaxed text-slate-500 sm:text-xs dark:text-slate-400">
          Tip: Drag any task using the grip handle with mouse, touch, or Space + Arrow keys.
        </p>
      </ModalBody>
    </ModalShell>
  );
}
