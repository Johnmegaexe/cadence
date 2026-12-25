import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Moon, ShieldCheck, Sparkles, Sun, Zap } from 'lucide-react';
import { CadenceLogo } from './BrandLogo';
import { useTheme } from '../context/ThemeContext';
import { isDevMockEnabled } from '../lib/env';

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <div className="antigravity-mesh relative flex min-h-dvh flex-col overflow-x-clip lg:flex-row">
      {/* Ambient floating aurora orbs (Google Antigravity inspired) */}
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none fixed -top-24 left-1/4 h-96 w-96 rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-500/20"
      />
      <div
        aria-hidden="true"
        className="animate-aurora-slow pointer-events-none fixed -bottom-24 right-1/4 h-96 w-96 rounded-full bg-sky-400/15 blur-3xl dark:bg-sky-500/15"
      />

      {/* Top right theme toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
        className="glass-surface fixed right-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/70 text-slate-600 shadow-sm transition hover:scale-105 hover:text-slate-900 dark:border-white/10 dark:text-slate-300 dark:hover:text-white"
      >
        {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      {/* Left Hero Panel (Desktop) */}
      <div className="relative hidden flex-col justify-between overflow-hidden p-12 lg:flex lg:w-[54%] xl:p-16">
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" aria-label="Back to Cadence home">
            <CadenceLogo size={36} showWordmark />
          </Link>
          {isDevMockEnabled && (
            <span className="rounded-full border border-amber-300/70 bg-amber-50/90 px-3 py-1 text-xs font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200">
              Local Preview Mode
            </span>
          )}
        </div>

        <div className="relative z-10 my-auto max-w-xl py-10">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200/70 bg-white/70 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm backdrop-blur-md dark:border-indigo-400/25 dark:bg-indigo-500/10 dark:text-indigo-200">
            <Sparkles className="h-3.5 w-3.5" />
            Thoughtfully crafted for calm momentum
          </div>

          <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 xl:text-5xl dark:text-white">
            Your tasks, in perfect{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-sky-300 dark:to-violet-300">
              cadence.
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Effortless cloud sync, tactile drag-and-drop across List and Table views, smart due
            dates, and a serene Focus Mode — installable on desktop, iOS, and Android.
          </p>

          {/* Elevated product preview card */}
          <div className="glass-card mt-10 rounded-3xl border border-white/70 p-6 dark:border-white/10">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Product Launch
                </span>
                <span className="tabular-nums rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                  2 open
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Synced
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white/85 px-4 py-3 shadow-xs dark:border-white/10 dark:bg-slate-800/70">
                <div className="flex items-center gap-3">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-indigo-500/50" />
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
                    Polish mobile drag-and-drop feel
                  </span>
                </div>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-200">
                  Today
                </span>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white/85 px-4 py-3 shadow-xs dark:border-white/10 dark:bg-slate-800/70">
                <div className="flex items-center gap-3">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-rose-400/70" />
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
                    Audit Row Level Security rules
                  </span>
                </div>
                <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
                  High
                </span>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-transparent bg-slate-100/70 px-4 py-3 opacity-70 dark:bg-white/5">
                <div className="flex items-center gap-3">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                  <span className="text-sm text-slate-500 line-through dark:text-slate-400">
                    Ship installable PWA manifest & icons
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-6 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            Private RLS-secured accounts
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-indigo-500" />
            Instant cross-device sync
          </span>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 py-12 sm:px-8">
        <div className="mb-8 flex flex-col items-center gap-2 lg:hidden">
          <Link to="/" aria-label="Back to Cadence home">
            <CadenceLogo size={44} showWordmark />
          </Link>
          {isDevMockEnabled && (
            <span className="rounded-full border border-amber-300/70 bg-amber-50/90 px-3 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200">
              Local Preview Mode
            </span>
          )}
        </div>

        <div className="glass-card animate-float-in w-full max-w-[420px] rounded-3xl border border-white/80 p-7 sm:p-9 dark:border-white/10">
          <div className="mb-7">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>

          {children}

          {footer && <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
