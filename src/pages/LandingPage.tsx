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
import { useIsMobileViewport } from '../hooks/useMediaQuery';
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
  /*
   * Only used to drop the wordmark from the nav on a phone — the brand mark,
   * the install button, the theme toggle and "Get started" already fill a
   * 320px bar. The link keeps its `aria-label`, so its accessible name is
   * identical in both branches.
   */
  const isMobile = useIsMobileViewport();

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
      {/*
        Ambient floating aurora orbs. Deliberately much smaller below `sm`: a
        28rem blurred layer is both wider than the phone and expensive to
        repaint while scrolling. Fixed positioning keeps them out of the
        document's scrollable overflow, so they cannot cause sideways scroll.
      */}
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none fixed -top-24 left-[8%] h-[17rem] w-[17rem] rounded-full bg-indigo-500/15 blur-3xl sm:-top-28 sm:left-[12%] sm:h-[28rem] sm:w-[28rem] dark:bg-indigo-500/22"
      />
      <div
        aria-hidden="true"
        className="animate-aurora-slow pointer-events-none fixed right-[6%] top-[30%] h-[15rem] w-[15rem] rounded-full bg-sky-400/15 blur-3xl sm:right-[10%] sm:top-[28%] sm:h-[26rem] sm:w-[26rem] dark:bg-sky-500/16"
      />

      {/*
        Floating Glass Navbar. The outer padding is written as max(…, env(…))
        rather than px-4/pt-4 so a notch or a landscape "ear" can never sit on
        top of the pill; on a desktop every env() resolves to 0 and the values
        collapse back to the original 1rem / 1.5rem.
      */}
      <header className="sticky top-0 z-40 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(1rem,env(safe-area-inset-top))] sm:pl-6 sm:pr-6 sm:pt-4">
        <nav
          aria-label="Primary navigation"
          className="glass-surface mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-2xl border border-white/70 px-3 py-2 shadow-sm sm:px-5 sm:py-2.5 dark:border-white/10"
        >
          <Link to="/" className="shrink-0" aria-label="Cadence home">
            <CadenceLogo size={32} showWordmark={!isMobile} />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {!pwa.isInstalled && (
              <button
                type="button"
                onClick={handleInstallClick}
                aria-label="Install Cadence app"
                /*
                 * Installing is the single most valuable action a phone
                 * visitor can take, so it is no longer desktop-only — below
                 * `sm` it collapses to a 40px icon chip (44px hit area via
                 * .touch-target) and only the label is dropped.
                 */
                className="touch-target inline-flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/70 text-xs font-semibold text-slate-700 transition hover:bg-white sm:h-auto sm:w-auto sm:px-3 sm:py-1.5 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <Download className="h-4.5 w-4.5 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Install app</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
              className="touch-target flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-200/60 hover:text-slate-900 sm:h-9 sm:w-9 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4.5 w-4.5 sm:h-4 sm:w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4.5 w-4.5 sm:h-4 sm:w-4" aria-hidden="true" />
              )}
            </button>

            {/*
              Hidden below `sm` — four controls plus a text link overflow a
              320px bar. Phone visitors reach sign-in from the full-width
              "Log in" button in the hero and from the footer.
            */}
            <Link
              to="/login"
              className="hidden rounded-xl px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200/60 hover:text-slate-900 sm:block dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
            >
              Log in
            </Link>

            <Link
              to="/signup"
              className="touch-target inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98] sm:min-h-0 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              <span>Get started</span>
              <ArrowRight className="hidden h-3.5 w-3.5 sm:inline" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl pb-14 pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] pt-10 sm:pb-16 sm:pl-8 sm:pr-8 sm:pt-20">
        {/* SECTION 1 — HERO + INTERACTIVE STATIC PREVIEW */}
        <section className="grid items-center gap-10 sm:gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <div className="animate-float-in">
            <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 px-3 py-1.5 text-[11px] font-semibold text-indigo-700 shadow-2xs backdrop-blur-md sm:mb-5 sm:px-3.5 sm:text-xs dark:border-indigo-400/25 dark:bg-indigo-500/12 dark:text-indigo-200">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Thoughtfully crafted for calm momentum
            </div>

            <h1 className="font-display text-balance text-[2rem] font-extrabold leading-[1.1] tracking-tight text-slate-900 min-[390px]:text-4xl sm:text-wrap sm:text-5xl sm:leading-[1.06] xl:text-6xl dark:text-white">
              Your tasks, in perfect{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-sky-300 dark:to-violet-300">
                cadence.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:mt-5 sm:text-lg dark:text-slate-300">
              A calm, cloud-synced to-do workspace with tactile drag-and-drop across List and Table
              views, smart due dates, and a distraction-free Focus Mode — installable on desktop,
              iOS, and Android.
            </p>

            {/*
              Phones get stacked, full-width, 52px-tall CTAs. Side-by-side
              pills wrapped into a ragged two-row block at 320px, which is the
              classic "desktop layout squeezed onto a phone" tell.
            */}
            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                to="/signup"
                className="group inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-slate-800 active:scale-[0.98] sm:min-h-0 sm:w-auto dark:bg-indigo-500 dark:shadow-indigo-500/25 dark:hover:bg-indigo-400"
              >
                Get started free
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                to="/login"
                className="glass-surface inline-flex min-h-13 w-full items-center justify-center rounded-2xl border border-slate-200/90 px-6 py-3.5 text-sm font-bold text-slate-800 shadow-xs transition hover:bg-white active:scale-[0.98] sm:min-h-0 sm:w-auto dark:border-white/15 dark:text-white dark:hover:bg-white/10"
              >
                Log in
              </Link>
            </div>

            <div className="mt-6 flex flex-col gap-2 text-xs font-medium text-slate-500 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
                RLS-isolated user accounts
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="h-4 w-4 shrink-0 text-indigo-500" aria-hidden="true" />
                Installable PWA on phone &amp; desktop
              </span>
            </div>
          </div>

          {/* Interactive Static Demo Card */}
          <div className="animate-float-in">
            <div className="glass-card rounded-3xl border border-white/80 p-4 sm:p-6 dark:border-white/10">
              {/* Phone: identity on top, a full-width segmented control beneath it */}
              <div className="mb-4 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <MomentumRing openCount={openCount} doneCount={doneCount} accentColor="#6366F1" size={48} />
                  <div className="min-w-0">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-500" />
                      <h2 className="font-display truncate text-base font-bold text-slate-900 dark:text-white">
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
                  className="inline-flex w-full rounded-xl bg-slate-200/65 p-1 sm:w-auto dark:bg-white/10"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewMode('list')}
                    aria-pressed={previewMode === 'list'}
                    className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 text-[13px] font-semibold transition sm:min-h-0 sm:flex-initial sm:gap-1 sm:py-1 sm:text-xs ${
                      previewMode === 'list'
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <LayoutList className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                    List
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('table')}
                    aria-pressed={previewMode === 'table'}
                    className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 text-[13px] font-semibold transition sm:min-h-0 sm:flex-initial sm:gap-1 sm:py-1 sm:text-xs ${
                      previewMode === 'table'
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Table2 className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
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
                      className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition sm:py-3 ${
                        task.done
                          ? 'border-transparent bg-slate-100/75 opacity-75 dark:bg-white/[0.04]'
                          : 'border-slate-200/80 bg-white/90 shadow-2xs hover:border-indigo-300 dark:border-white/10 dark:bg-slate-800/75'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition sm:h-5 sm:w-5 ${
                          task.done
                            ? 'animate-check-pop border-emerald-500 bg-emerald-500 text-white'
                            : task.priority === 'High'
                              ? 'border-rose-400'
                              : 'border-indigo-400/70'
                        }`}
                      >
                        {task.done && <Check className="h-3.5 w-3.5 stroke-[3] sm:h-3 sm:w-3" />}
                      </span>
                      {/*
                        Below `sm` the due pill drops under the title so a long
                        task name gets the full row width instead of being
                        truncated after ~15 characters at 320px.
                      */}
                      <span className="flex min-w-0 flex-1 flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                        <span
                          className={`min-w-0 break-words text-sm font-medium sm:truncate ${
                            task.done
                              ? 'text-slate-400 line-through dark:text-slate-500'
                              : 'text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {task.title}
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
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-slate-200/80 dark:border-white/10">
                  {/*
                    A three-column table inside a 240px card is unreadable, so
                    phones get the same data as stacked rows. The real <table>
                    stays in the markup and takes over from `sm`.
                  */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 bg-slate-50/90 px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:hidden dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400">
                    <span>Task</span>
                    <span>Priority · Due</span>
                  </div>
                  <ul className="divide-y divide-slate-100 sm:hidden dark:divide-white/5">
                    {demoTasks.map((task) => (
                      <li key={task.id}>
                        <button
                          type="button"
                          onClick={() => toggleDemoTask(task.id)}
                          className="flex w-full flex-col items-start gap-2 bg-white/80 px-3.5 py-3 text-left transition active:bg-indigo-50/60 dark:bg-slate-800/50 dark:active:bg-white/5"
                        >
                          <span
                            className={`break-words text-sm font-medium ${
                              task.done
                                ? 'text-slate-400 line-through dark:text-slate-500'
                                : 'text-slate-800 dark:text-slate-100'
                            }`}
                          >
                            {task.title}
                          </span>
                          <span className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${PRIORITY_PILL[task.priority]}`}
                            >
                              {task.priority}
                            </span>
                            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              {task.done ? 'Done' : task.due}
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>

                  <table className="hidden w-full border-collapse text-left text-xs sm:table">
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

              <p className="mt-3.5 text-balance text-center text-[11px] font-medium text-slate-400 sm:mt-4 dark:text-slate-500">
                Interactive preview — try ticking a task or switching to Table view
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2 — 3-CARD BENTO FEATURES + FINAL CTA */}
        <section className="mt-16 sm:mt-24" aria-labelledby="features-heading">
          <div className="mb-8 max-w-2xl sm:mb-10">
            <h2
              id="features-heading"
              className="font-display text-balance text-2xl font-extrabold tracking-tight text-slate-900 sm:text-wrap sm:text-3xl dark:text-white"
            >
              Simple on the surface. Effortless underneath.
            </h2>
            <p className="mt-2 text-[15px] text-slate-600 sm:text-base dark:text-slate-300">
              Every detail — from keyboard shortcuts to mobile swipe gestures — is built to keep
              you moving without clutter.
            </p>
          </div>

          <div className="grid gap-4 sm:gap-5 md:grid-cols-3">
            <article className="glass-card rounded-3xl border border-white/80 p-5 transition hover:-translate-y-0.5 sm:p-6 dark:border-white/10">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/12 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                <Table2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                List &amp; Table drag-and-drop
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                Reshuffle tasks smoothly on desktop and mobile with dedicated touch handles. Switch
                between calm List view and sortable Table view anytime.
              </p>
            </article>

            <article className="glass-card rounded-3xl border border-white/80 p-5 transition hover:-translate-y-0.5 sm:p-6 dark:border-white/10">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/12 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300">
                <Timer className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Zen Focus Mode &amp; Momentum
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                Press <kbd className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[11px] dark:bg-white/10">F</kbd>{' '}
                to spotlight one task with a built-in flow timer, or watch your live Momentum Ring
                fill as you complete items.
              </p>
            </article>

            <article className="glass-card rounded-3xl border border-white/80 p-5 transition hover:-translate-y-0.5 sm:p-6 dark:border-white/10">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Private sync &amp; installable PWA
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                Backed by Supabase Postgres with strict Row Level Security so your lists are yours
                alone — synced across every device and installable from your browser.
              </p>
            </article>
          </div>

          {/* Bottom CTA Banner */}
          <div className="glass-card mt-8 flex flex-col items-start justify-between gap-5 rounded-3xl border border-indigo-200/70 p-6 sm:mt-10 sm:flex-row sm:items-center sm:gap-6 sm:p-9 dark:border-indigo-400/20">
            <div className="min-w-0">
              <h3 className="font-display text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                Ready to find your cadence?
              </h3>
              <p className="mt-1.5 text-[15px] text-slate-600 sm:mt-1 sm:text-sm dark:text-slate-300">
                Create a free account in seconds and start organizing across all your devices.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                to="/signup"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-slate-800 active:scale-[0.98] sm:min-h-0 sm:w-auto dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                Create free account
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-slate-300/80 bg-white/80 px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-white active:scale-[0.98] sm:min-h-0 sm:w-auto dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              >
                Log in
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* The bottom padding clears the home indicator on a gesture-nav phone. */}
      <footer className="relative z-10 border-t border-slate-200/70 pb-[max(1.5rem,env(safe-area-inset-bottom))] pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] pt-6 dark:border-white/8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-xs text-slate-500 sm:flex-row sm:gap-2 dark:text-slate-400">
          <div className="flex min-w-0 flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <CadenceLogo size={20} />
            <span className="font-semibold text-slate-700 dark:text-slate-200">Cadence</span>
            <span>· Calm task workspace</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-4">
            <Link
              to="/login"
              className="inline-flex min-h-11 items-center rounded-lg px-3 hover:text-slate-900 sm:min-h-0 sm:px-0 dark:hover:text-white"
            >
              Log in
            </Link>
            <Link
              to="/signup"
              className="inline-flex min-h-11 items-center rounded-lg px-3 hover:text-slate-900 sm:min-h-0 sm:px-0 dark:hover:text-white"
            >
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
