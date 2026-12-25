import { useEffect, useState } from 'react';
import {
  Check,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  X,
} from 'lucide-react';
import { PriorityBadge } from './PriorityBadge';
import { useIsMobileViewport } from '../hooks/useMediaQuery';
import { useScrollLock } from '../hooks/useDismiss';
import { formatDueBadge } from '../lib/dateUtils';
import type { TodoItem } from '../types/domain';

const PRESETS = [
  { label: '25m', seconds: 25 * 60 },
  { label: '15m', seconds: 15 * 60 },
  { label: '5m', seconds: 5 * 60 },
];

/**
 * Full-screen single-task timer.
 *
 * - Phones: edge-to-edge and safe-area aware, with a ring that scales down to
 *   fit a 320px screen, the duration presets lifted out of the ring into a
 *   full-width segmented control, and a 2x2 action grid of 48px targets. The
 *   middle section scrolls, so nothing is ever clipped on a short handset or
 *   in landscape.
 * - Tablets & up: the original centered composition, untouched.
 */
export function FocusModeOverlay({
  open,
  listName,
  openItems,
  onComplete,
  onClose,
}: {
  open: boolean;
  listName: string;
  openItems: TodoItem[];
  onComplete: (itemId: string) => void;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [duration, setDuration] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const isMobile = useIsMobileViewport();

  useScrollLock(open);

  useEffect(() => {
    if (!open) {
      setRunning(false);
      return;
    }
    setIndex(0);
  }, [open]);

  useEffect(() => {
    if (!running || !open) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, open]);

  if (!open) return null;

  const currentItem =
    openItems.length > 0 ? openItems[index % openItems.length] : null;
  const due = currentItem ? formatDueBadge(currentItem.dueDate, false) : null;

  const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
  const secs = String(remaining % 60).padStart(2, '0');
  const progress = duration > 0 ? (duration - remaining) / duration : 0;
  // Ring geometry stays in viewBox units; the rendered size is pure CSS, so
  // the stroke scales with the circle instead of thickening on small screens.
  const ringR = 112;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - progress);

  const handleComplete = () => {
    if (!currentItem) return;
    onComplete(currentItem.id);
    setIndex(0);
  };

  /*
   * One instance only — rendered inside the ring on a desktop, and below it on
   * a phone (where a 44px segmented control beats a 20px chip you cannot hit).
   */
  const presetRow = (
    <div className="mt-4 flex w-full items-center justify-center gap-2 sm:mt-3 sm:w-auto sm:gap-1.5">
      {PRESETS.map((p) => (
        <button
          key={p.label}
          type="button"
          onClick={() => {
            setRunning(false);
            setDuration(p.seconds);
            setRemaining(p.seconds);
          }}
          className={`h-11 flex-1 rounded-2xl text-sm font-semibold transition active:scale-[0.97] motion-reduce:transition-none sm:h-auto sm:flex-initial sm:rounded-full sm:px-2.5 sm:py-0.5 sm:text-[11px] sm:active:scale-100 ${
            duration === p.seconds
              ? 'bg-indigo-500 text-white'
              : 'bg-white/10 text-slate-300 hover:bg-white/20'
          }`}
        >
          {p.label}
        </button>
      ))}
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Zen Focus Mode"
      className="fixed inset-0 z-[95] flex flex-col items-center justify-between overflow-hidden bg-[#090D18]/92 text-white backdrop-blur-2xl sm:px-6 sm:py-8"
    >
      {/* Ambient aura */}
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none absolute left-1/2 top-1/2 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/20 blur-[80px] sm:h-[34rem] sm:w-[34rem] sm:blur-[110px]"
      />

      <header className="pt-safe relative z-10 flex w-full max-w-3xl shrink-0 items-center justify-between gap-2 px-4 pb-2 sm:px-0 sm:pb-0 sm:pt-0">
        <div className="inline-flex min-w-0 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-indigo-100 sm:px-3.5">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-300" />
          <span className="truncate">Focus Mode · {listName}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Exit Focus Mode"
          className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 text-xs font-semibold text-white/90 transition hover:bg-white/20 active:scale-[0.97] motion-reduce:transition-none sm:h-auto sm:px-3.5 sm:py-1.5 sm:active:scale-100"
        >
          <span>Exit</span>
          <X className="h-4 w-4" />
        </button>
      </header>

      {/*
       * The scroll container on phones: a 568px-tall handset cannot show the
       * ring and every control at once, and in landscape nothing fits. From
       * `sm` it reverts to an auto-height block centred by `my-auto`.
       */}
      <main className="soft-scroll pb-safe relative z-10 flex min-h-0 w-full max-w-2xl flex-1 flex-col items-center overflow-y-auto overscroll-contain px-4 pt-2 text-center sm:my-auto sm:flex-initial sm:overflow-visible sm:px-0 sm:pb-0 sm:pt-0">
        <div className="my-auto flex w-full flex-col items-center">
          {currentItem ? (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-center gap-1.5 sm:mb-4 sm:gap-2">
                <span className="tabular-nums rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                  Task {(index % openItems.length) + 1} of {openItems.length}
                </span>
                {currentItem.priority !== 'none' && <PriorityBadge priority={currentItem.priority} />}
                {due && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      due.tone === 'overdue'
                        ? 'bg-rose-500/25 text-rose-200'
                        : 'bg-white/10 text-sky-200'
                    }`}
                  >
                    {due.label}
                  </span>
                )}
              </div>

              <h2 className="font-display max-w-xl text-2xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
                {currentItem.title}
              </h2>

              {/* Circular timer */}
              <div className="relative mt-7 flex items-center justify-center sm:mt-10">
                <svg
                  width={260}
                  height={260}
                  viewBox="0 0 260 260"
                  className="h-48 w-48 -rotate-90 min-[380px]:h-56 min-[380px]:w-56 sm:h-[260px] sm:w-[260px]"
                  aria-hidden="true"
                >
                  <circle
                    cx={130}
                    cy={130}
                    r={ringR}
                    fill="none"
                    strokeWidth={8}
                    className="stroke-white/10"
                  />
                  <circle
                    cx={130}
                    cy={130}
                    r={ringR}
                    fill="none"
                    strokeWidth={8}
                    strokeLinecap="round"
                    stroke="url(#focus-timer-grad)"
                    strokeDasharray={ringC}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-700 ease-linear motion-reduce:transition-none"
                  />
                  <defs>
                    <linearGradient id="focus-timer-grad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#818CF8" />
                      <stop offset="100%" stopColor="#38BDF8" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="tabular-nums font-display text-[2.75rem] font-bold tracking-tight text-white min-[380px]:text-5xl sm:text-6xl">
                    {mins}:{secs}
                  </span>
                  {!isMobile && presetRow}
                </div>
              </div>

              {isMobile && presetRow}

              {/*
               * Phones get a 2x2 grid of 48px targets; `sm:contents` dissolves
               * the row wrappers so the desktop keeps its single wrapped line.
               */}
              <div className="mt-7 flex w-full flex-col gap-2.5 sm:mt-9 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-3">
                <div className="flex w-full items-center gap-2.5 sm:contents">
                  <button
                    type="button"
                    onClick={() => setRunning((r) => !r)}
                    className="inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-[15px] font-bold text-slate-900 shadow-lg transition hover:bg-indigo-50 active:scale-[0.98] motion-reduce:transition-none sm:h-auto sm:flex-initial sm:px-6 sm:py-3 sm:text-sm"
                  >
                    {running ? (
                      <Pause className="h-4 w-4 shrink-0" />
                    ) : (
                      <Play className="h-4 w-4 shrink-0" />
                    )}
                    <span className="truncate">
                      {running ? 'Pause' : remaining === 0 ? 'Restart' : 'Start Focus'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRunning(false);
                      setRemaining(duration);
                    }}
                    aria-label="Reset timer"
                    className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20 active:scale-[0.96] motion-reduce:transition-none sm:h-11 sm:w-11 sm:active:scale-100"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex w-full items-center gap-2.5 sm:contents">
                  <button
                    type="button"
                    onClick={handleComplete}
                    className="inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 text-[15px] font-bold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 active:scale-[0.98] motion-reduce:transition-none sm:h-auto sm:flex-initial sm:px-5 sm:py-3 sm:text-sm"
                  >
                    <Check className="h-4 w-4 shrink-0 stroke-[3]" />
                    <span className="truncate">Complete &amp; Next</span>
                  </button>
                  {openItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setIndex((i) => i + 1)}
                      className="inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-white/10 px-4 text-[15px] font-semibold text-white/90 transition hover:bg-white/20 active:scale-[0.97] motion-reduce:transition-none sm:h-auto sm:py-3 sm:text-sm sm:active:scale-100"
                    >
                      Skip
                      <SkipForward className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-500/20 text-emerald-300">
                <Check className="h-8 w-8 stroke-[2.5]" />
              </div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">All tasks completed!</h2>
              <p className="break-anywhere text-sm text-slate-300">
                There are no open items left in {listName}. Nicely done.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 inline-flex h-12 w-full items-center justify-center rounded-2xl bg-white px-6 text-[15px] font-bold text-slate-900 transition hover:bg-indigo-50 active:scale-[0.98] motion-reduce:transition-none sm:h-auto sm:w-auto sm:py-2.5 sm:text-sm sm:active:scale-100"
              >
                Return to workspace
              </button>
            </div>
          )}
        </div>
      </main>

      <footer className="relative z-10 hidden shrink-0 text-xs text-slate-400 sm:block">
        Press <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-slate-200">Esc</kbd>{' '}
        anytime to exit Focus Mode
      </footer>
    </div>
  );
}
