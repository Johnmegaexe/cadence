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
import { formatDueBadge } from '../lib/dateUtils';
import type { TodoItem } from '../types/domain';

const PRESETS = [
  { label: '25m', seconds: 25 * 60 },
  { label: '15m', seconds: 15 * 60 },
  { label: '5m', seconds: 5 * 60 },
];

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
  const ringR = 112;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - progress);

  const handleComplete = () => {
    if (!currentItem) return;
    onComplete(currentItem.id);
    setIndex(0);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Zen Focus Mode"
      className="fixed inset-0 z-[95] flex flex-col items-center justify-between bg-[#090D18]/92 px-6 py-8 text-white backdrop-blur-2xl"
    >
      {/* Ambient aura */}
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/20 blur-[110px]"
      />

      <header className="relative z-10 flex w-full max-w-3xl items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-indigo-100">
          <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
          Focus Mode · {listName}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Exit Focus Mode"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/90 transition hover:bg-white/20"
        >
          <span>Exit</span>
          <X className="h-4 w-4" />
        </button>
      </header>

      <main className="relative z-10 my-auto flex w-full max-w-2xl flex-col items-center text-center">
        {currentItem ? (
          <>
            <div className="mb-4 flex items-center gap-2">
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
            <div className="relative mt-10 flex items-center justify-center">
              <svg width={260} height={260} className="-rotate-90" aria-hidden="true">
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
                  className="transition-all duration-700 ease-linear"
                />
                <defs>
                  <linearGradient id="focus-timer-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#818CF8" />
                    <stop offset="100%" stopColor="#38BDF8" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="tabular-nums font-display text-5xl font-bold tracking-tight text-white sm:text-6xl">
                  {mins}:{secs}
                </span>
                <div className="mt-3 flex items-center gap-1.5">
                  {PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setRunning(false);
                        setDuration(p.seconds);
                        setRemaining(p.seconds);
                      }}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                        duration === p.seconds
                          ? 'bg-indigo-500 text-white'
                          : 'bg-white/10 text-slate-300 hover:bg-white/20'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-bold text-slate-900 shadow-lg transition hover:bg-indigo-50 active:scale-[0.98]"
              >
                {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {running ? 'Pause' : remaining === 0 ? 'Restart' : 'Start Focus'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setRemaining(duration);
                }}
                aria-label="Reset timer"
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleComplete}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 active:scale-[0.98]"
              >
                <Check className="h-4 w-4 stroke-[3]" />
                Complete &amp; Next
              </button>
              {openItems.length > 1 && (
                <button
                  type="button"
                  onClick={() => setIndex((i) => i + 1)}
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white/90 transition hover:bg-white/20"
                >
                  Skip
                  <SkipForward className="h-4 w-4" />
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-500/20 text-emerald-300">
              <Check className="h-8 w-8 stroke-[2.5]" />
            </div>
            <h2 className="font-display text-3xl font-bold">All tasks completed!</h2>
            <p className="text-sm text-slate-300">
              There are no open items left in {listName}. Nicely done.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 rounded-2xl bg-white px-6 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-indigo-50"
            >
              Return to workspace
            </button>
          </div>
        )}
      </main>

      <footer className="relative z-10 text-xs text-slate-400">
        Press <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-slate-200">Esc</kbd>{' '}
        anytime to exit Focus Mode
      </footer>
    </div>
  );
}
