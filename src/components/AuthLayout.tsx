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
    /*
     * Vertical safe-area insets live on the shell (the notch above the theme
     * toggle, the home indicator below the card). They are cleared from `sm`
     * up so the desktop two-column layout is byte-for-byte what it was.
     */
    <div className="antigravity-mesh pt-safe pb-safe relative flex min-h-dvh flex-col overflow-x-clip sm:pt-0 sm:pb-0 lg:flex-row">
      {/* Ambient floating aurora orbs (Google Antigravity inspired) */}
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none fixed -top-24 left-1/4 h-64 w-64 rounded-full bg-indigo-500/15 blur-3xl sm:h-96 sm:w-96 dark:bg-indigo-500/20"
      />
      <div
        aria-hidden="true"
        className="animate-aurora-slow pointer-events-none fixed -bottom-24 right-1/4 h-64 w-64 rounded-full bg-sky-400/15 blur-3xl sm:h-96 sm:w-96 dark:bg-sky-500/15"
      />

      {/*
        Top right theme toggle. The wrapper owns the safe-area offset so the
        button keeps a clean 44px box on phones and clears the notch / the
        landscape "ear" instead of hiding underneath it.
      */}
      <div className="pt-safe pr-safe pointer-events-none fixed right-0 top-0 z-30 flex sm:pt-4 sm:pr-4">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
          className="glass-surface pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/70 text-slate-600 shadow-sm transition hover:scale-105 hover:text-slate-900 active:scale-95 motion-reduce:active:scale-100 sm:h-10 sm:w-10 dark:border-white/10 dark:text-slate-300 dark:hover:text-white"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="h-5 w-5 sm:h-4 sm:w-4" />
          ) : (
            <Moon className="h-5 w-5 sm:h-4 sm:w-4" />
          )}
        </button>
      </div>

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

      {/*
        Right Auth Form Panel.
        Horizontal padding resolves to 16px on a phone but grows to the
        landscape notch inset when there is one. Vertical centring is done with
        `my-auto` on the inner column rather than `justify-center` on the
        flex container, so a tall form (errors + password strength + OAuth on a
        320px screen) scrolls instead of having its top edge clipped away.
      */}
      <main className="relative z-10 flex flex-1 flex-col items-center pb-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-6 sm:pb-12 sm:pl-8 sm:pr-8 sm:pt-12">
        <div className="my-auto flex w-full max-w-[420px] flex-col items-center">
          <div className="mb-6 flex flex-col items-center gap-2 sm:mb-8 lg:hidden">
            <Link
              to="/"
              aria-label="Back to Cadence home"
              className="inline-flex rounded-2xl transition active:scale-[0.97] motion-reduce:active:scale-100"
            >
              <CadenceLogo size={44} showWordmark />
            </Link>
            {isDevMockEnabled && (
              <span className="rounded-full border border-amber-300/70 bg-amber-50/90 px-3 py-0.5 text-center text-[11px] font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200">
                Local Preview Mode
              </span>
            )}
          </div>

          <div className="glass-card animate-float-in w-full rounded-[28px] border border-white/80 p-5 sm:rounded-3xl sm:p-9 dark:border-white/10">
            <div className="mb-6 sm:mb-7">
              <h2 className="font-display text-[26px]/[1.15] font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                {title}
              </h2>
              <p className="mt-2 text-[15px]/relaxed text-slate-500 sm:mt-1.5 sm:text-sm dark:text-slate-400">
                {subtitle}
              </p>
            </div>

            {children}

            {footer && (
              <div className="mt-6 text-center text-[15px] text-slate-500 sm:text-sm dark:text-slate-400">
                {footer}
              </div>
            )}
          </div>
        </div>

        {/*
          Reserves the on-screen keyboard's height as real document height, so
          the submit button can always be scrolled above the keyboard on iOS
          (where the keyboard does not shrink the layout viewport). Collapses
          to 0 the moment the keyboard closes, and on every desktop browser.
        */}
        <div aria-hidden="true" className="kb-pad w-full shrink-0" />
      </main>
    </div>
  );
}
