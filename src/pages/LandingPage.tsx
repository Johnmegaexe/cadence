import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Download,
  LayoutList,
  Moon,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Table2,
  Timer,
} from 'lucide-react';
import { CadenceLogo } from '../components/BrandLogo';
import { MomentumRing } from '../components/MomentumRing';
import { PwaInstallModal } from '../components/PwaInstallModal';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { usePwaInstall } from '../hooks/usePwaInstall';

interface PreviewTask {
  id: string;
  title: string;
  due: string;
  priority: 'High' | 'Medium' | 'Low';
  done: boolean;
}

const INITIAL_PREVIEW_TASKS: PreviewTask[] = [
  {
    id: 'p1',
    title: 'Polish mobile drag-and-drop feel',
    due: 'Today',
    priority: 'Medium',
    done: false,
  },
  {
    id: 'p2',
    title: 'Audit Row Level Security rules',
    due: 'Tomorrow',
    priority: 'High',
    done: false,
  },
  {
    id: 'p3',
    title: 'Ship installable PWA manifest & icons',
    due: 'Done',
    priority: 'Low',
    done: true,
  },
];

const PRIORITY_PILL: Record<PreviewTask['priority'], string> = {
  High: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
  Medium:
    'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
  Low: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30',
};

export function LandingPage() {
  const { user, loading } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const pwa = usePwaInstall();

  const [demoTasks, setDemoTasks] = useState<PreviewTask[]>(INITIAL_PREVIEW_TASKS);
  const [previewMode, setPreviewMode] = useState<'list' | 'table'>('list');
  const [installModalOpen, setInstallModalOpen] = useState(false);

  if (!loading && user) {
    return <Navigate to="/app" replace />;
  }

  const openCount = demoTasks.filter((t) => !t.done).length;
  const doneCount = demoTasks.filter((t) => t.done).length;

  const toggleDemoTask = (id: string) => {
    setDemoTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    );
  };

  const handleInstallClick = async () => {
    const outcome = await pwa.promptInstall();
    if (outcome === 'accepted') {
      showToast('Cadence installed to your device!', { tone: 'success' });
    } else if (outcome === 'ios-guide' || outcome === 'manual') {
      setInstallModalOpen(true);
    }
  };

  return (
    <div className="antigravity-mesh relative min-h-dvh overflow-x-clip text-slate-900 dark:text-slate-100">
      {/* Ambient floating aurora orbs */}
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none fixed -top-28 left-[12%] h-[28rem] w-[28rem] rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-500/22"
      />
      <div
        aria-hidden="true"
        className="animate-aurora-slow pointer-events-none fixed right-[10%] top-[28%] h-[26rem] w-[26rem] rounded-full bg-sky-400/15 blur-3xl dark:bg-sky-500/16"
      />

      {/* Floating Glass Navbar */}
      <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
        <nav
          aria-label="Primary navigation"
          className="glass-surface mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-white/70 px-4 py-2.5 shadow-sm sm:px-5 dark:border-white/10"
        >
          <Link to="/" className="shrink-0" aria-label="Cadence home">
            <CadenceLogo size={32} showWordmark />
          </Link>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {!pwa.isInstalled && (
              <button
                type="button"
                onClick={handleInstallClick}
                aria-label="Install Cadence app"
                className="hidden items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/70 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white sm:inline-flex dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Install app</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              to="/login"
              className="rounded-xl px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
            >
              Log in
            </Link>

            <Link
              to="/signup"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98] dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              <span>Get started</span>
              <ArrowRight className="hidden h-3.5 w-3.5 sm:inline" />
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-16 pt-14 sm:px-8 sm:pt-20">
        {/* SECTION 1 — HERO + INTERACTIVE STATIC PREVIEW */}
        <section className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <div className="animate-float-in">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-2xs backdrop-blur-md dark:border-indigo-400/25 dark:bg-indigo-500/12 dark:text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" />
              Thoughtfully crafted for calm momentum
            </div>

            <h1 className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-slate-900 sm:text-5xl xl:text-6xl dark:text-white">
              Your tasks, in perfect{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-sky-300 dark:to-violet-300">
                cadence.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              A calm, cloud-synced to-do workspace with tactile drag-and-drop across List and Table
              views, smart due dates, and a distraction-free Focus Mode — installable on desktop,
              iOS, and Android.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/signup"
                className="group inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-slate-800 active:scale-[0.98] dark:bg-indigo-500 dark:shadow-indigo-500/25 dark:hover:bg-indigo-400"
              >
                Get started free
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/login"
                className="glass-surface inline-flex items-center justify-center rounded-2xl border border-slate-200/90 px-6 py-3.5 text-sm font-bold text-slate-800 shadow-xs transition hover:bg-white dark:border-white/15 dark:text-white dark:hover:bg-white/10"
              >
                Log in
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                RLS-isolated user accounts
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="h-4 w-4 text-indigo-500" />
                Installable PWA on phone &amp; desktop
              </span>
            </div>
          </div>

          {/* Interactive Static Demo Card */}
          <div className="animate-float-in">
            <div className="glass-card rounded-3xl border border-white/80 p-5 sm:p-6 dark:border-white/10">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <MomentumRing openCount={openCount} doneCount={doneCount} accentColor="#6366F1" size={48} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                      <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        Product Launch
                      </h2>
                    </div>
                    <p className="tabular-nums text-xs font-medium text-slate-500 dark:text-slate-400">
                      {openCount} open · {doneCount} completed
                    </p>
                  </div>
                </div>

                <div
                  role="group"
                  aria-label="Preview layout mode"
                  className="inline-flex rounded-xl bg-slate-200/65 p-1 dark:bg-white/10"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewMode('list')}
                    aria-pressed={previewMode === 'list'}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      previewMode === 'list'
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <LayoutList className="h-3.5 w-3.5" />
                    List
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('table')}
                    aria-pressed={previewMode === 'table'}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      previewMode === 'table'
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Table2 className="h-3.5 w-3.5" />
                    Table
                  </button>
                </div>
              </div>

              {previewMode === 'list' ? (
                <div className="space-y-2.5">
                  {demoTasks.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => toggleDemoTask(task.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                        task.done
                          ? 'border-transparent bg-slate-100/75 opacity-75 dark:bg-white/[0.04]'
                          : 'border-slate-200/80 bg-white/90 shadow-2xs hover:border-indigo-300 dark:border-white/10 dark:bg-slate-800/75'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                            task.done
                              ? 'animate-check-pop border-emerald-500 bg-emerald-500 text-white'
                              : task.priority === 'High'
                                ? 'border-rose-400'
                                : 'border-indigo-400/70'
                          }`}
                        >
                          {task.done && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                        <span
                          className={`truncate text-sm font-medium ${
                            task.done
                              ? 'text-slate-400 line-through dark:text-slate-500'
                              : 'text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {task.title}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          task.done
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : PRIORITY_PILL[task.priority]
                        }`}
                      >
                        {task.done ? 'Done' : task.due}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-slate-200/80 dark:border-white/10">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200/70 bg-slate-50/90 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400">
                        <th className="px-3 py-2.5">Task</th>
                        <th className="px-3 py-2.5">Priority</th>
                        <th className="px-3 py-2.5 text-right">Due</th>
                      </tr>
                    </thead>
                    <tbody>
                      {demoTasks.map((task) => (
                        <tr
                          key={task.id}
                          onClick={() => toggleDemoTask(task.id)}
                          className="cursor-pointer border-b border-slate-100 bg-white/80 transition last:border-b-0 hover:bg-indigo-50/40 dark:border-white/5 dark:bg-slate-800/50 dark:hover:bg-white/5"
                        >
                          <td className="px-3 py-3 font-medium">
                            <span
                              className={
                                task.done
                                  ? 'text-slate-400 line-through dark:text-slate-500'
                                  : 'text-slate-800 dark:text-slate-100'
                              }
                            >
                              {task.title}
                            </span>
                          </td>
                          <td className="px-3 py-3">
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${PRIORITY_PILL[task.priority]}`}>
                              {task.priority}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-right text-slate-500 dark:text-slate-400">
                            {task.done ? 'Done' : task.due}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <p className="mt-4 text-center text-[11px] font-medium text-slate-400 dark:text-slate-500">
                Interactive preview — try ticking a task or switching to Table view
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2 — 3-CARD BENTO FEATURES + FINAL CTA */}
        <section className="mt-20 sm:mt-24" aria-labelledby="features-heading">
          <div className="mb-10 max-w-2xl">
            <h2
              id="features-heading"
              className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
            >
              Simple on the surface. Effortless underneath.
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-300">
              Every detail — from keyboard shortcuts to mobile swipe gestures — is built to keep
              you moving without clutter.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <article className="glass-card rounded-3xl border border-white/80 p-6 transition hover:-translate-y-0.5 dark:border-white/10">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/12 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                <Table2 className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                List &amp; Table drag-and-drop
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Reshuffle tasks smoothly on desktop and mobile with dedicated touch handles. Switch
                between calm List view and sortable Table view anytime.
              </p>
            </article>

            <article className="glass-card rounded-3xl border border-white/80 p-6 transition hover:-translate-y-0.5 dark:border-white/10">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/12 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300">
                <Timer className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Zen Focus Mode &amp; Momentum
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Press <kbd className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[11px] dark:bg-white/10">F</kbd>{' '}
                to spotlight one task with a built-in flow timer, or watch your live Momentum Ring
                fill as you complete items.
              </p>
            </article>

            <article className="glass-card rounded-3xl border border-white/80 p-6 transition hover:-translate-y-0.5 dark:border-white/10">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Private sync &amp; installable PWA
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Backed by Supabase Postgres with strict Row Level Security so your lists are yours
                alone — synced across every device and installable from your browser.
              </p>
            </article>
          </div>

          {/* Bottom CTA Banner */}
          <div className="glass-card mt-10 flex flex-col items-start justify-between gap-6 rounded-3xl border border-indigo-200/70 p-7 sm:flex-row sm:items-center sm:p-9 dark:border-indigo-400/20">
            <div>
              <h3 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Ready to find your cadence?
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Create a free account in seconds and start organizing across all your devices.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-slate-800 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                Create free account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="rounded-2xl border border-slate-300/80 bg-white/80 px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              >
                Log in
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-slate-200/70 px-5 py-6 dark:border-white/8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-xs text-slate-500 sm:flex-row dark:text-slate-400">
          <div className="flex items-center gap-2">
            <CadenceLogo size={20} />
            <span className="font-semibold text-slate-700 dark:text-slate-200">Cadence</span>
            <span>· Calm task workspace</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-slate-900 dark:hover:text-white">
              Log in
            </Link>
            <Link to="/signup" className="hover:text-slate-900 dark:hover:text-white">
              Sign up
            </Link>
          </div>
        </div>
      </footer>

      <PwaInstallModal
        open={installModalOpen}
        isIos={pwa.isIos}
        onClose={() => setInstallModalOpen(false)}
      />
    </div>
  );
}
