import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';

export function PwaInstallModal({
  open,
  isIos,
  onClose,
}: {
  open: boolean;
  isIos: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Install Cadence app"
      onClick={onClose}
    >
      <div
        className="glass-card animate-float-in w-full max-w-md rounded-3xl border border-white/70 p-6 shadow-2xl dark:border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
              {isIos ? <Smartphone className="h-5 w-5" /> : <Download className="h-5 w-5" />}
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Install Cadence
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Runs like a native app on your home screen
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install guide"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isIos ? (
          <ol className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-3 rounded-2xl bg-slate-100/80 p-3 dark:bg-white/5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                1
              </span>
              <span>
                Tap the <Share className="mx-0.5 inline h-4 w-4 text-indigo-500" />{' '}
                <strong>Share</strong> button in Safari&apos;s toolbar.
              </span>
            </li>
            <li className="flex items-start gap-3 rounded-2xl bg-slate-100/80 p-3 dark:bg-white/5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                2
              </span>
              <span>
                Scroll down and select{' '}
                <PlusSquare className="mx-0.5 inline h-4 w-4 text-indigo-500" />{' '}
                <strong>Add to Home Screen</strong>.
              </span>
            </li>
            <li className="flex items-start gap-3 rounded-2xl bg-slate-100/80 p-3 dark:bg-white/5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                3
              </span>
              <span>
                Tap <strong>Add</strong> — Cadence opens full-screen with its own app icon.
              </span>
            </li>
          </ol>
        ) : (
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <p className="rounded-2xl bg-slate-100/80 p-3.5 dark:bg-white/5">
              <strong>Chrome / Edge (Desktop):</strong> Click the install icon in the right side of
              your address bar, or open the browser menu and select{' '}
              <strong>Install Cadence</strong>.
            </p>
            <p className="rounded-2xl bg-slate-100/80 p-3.5 dark:bg-white/5">
              <strong>Android Chrome:</strong> Tap the three-dot menu and choose{' '}
              <strong>Add to Home screen</strong> or <strong>Install app</strong>.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
