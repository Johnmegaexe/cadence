import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { validateEmail, validatePassword } from '../lib/authErrors';
import { ENABLE_OAUTH, isDevMockEnabled } from '../lib/env';

export function LoginPage() {
  const { signIn, signInWithOAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath =
    (location.state as { from?: string } | null)?.from || '/app';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    const passErr = validatePassword(password);
    if (passErr) {
      setError(passErr);
      return;
    }

    setSubmitting(true);
    const res = await signIn(email, password);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    navigate(redirectPath, { replace: true });
  };

  const handleOAuth = async (provider: 'google' | 'github') => {
    setError(null);
    const res = await signInWithOAuth(provider);
    if (res.error) setError(res.error);
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to pick up right where you left off."
      footer={
        <>
          New to Cadence?{' '}
          <Link
            to="/signup"
            className="inline-flex min-h-11 items-center rounded-lg px-1.5 font-semibold text-indigo-600 transition hover:text-indigo-500 active:scale-[0.98] motion-reduce:active:scale-100 sm:min-h-0 sm:px-0 dark:text-indigo-400"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="break-anywhere min-w-0">{error}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="login-email"
            className="mb-2 block text-[13px] font-semibold uppercase tracking-wide text-slate-600 sm:mb-1.5 sm:text-xs dark:text-slate-300"
          >
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="next"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-base text-slate-900 shadow-xs outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 sm:py-2.5 sm:text-sm dark:border-white/10 dark:bg-slate-900/70 dark:text-white dark:placeholder:text-slate-500"
          />
        </div>

        <div>
          {/*
            The row is 44px tall on phones purely so "Forgot password?" is a
            legal tap target; it collapses back to a bare label row at `sm`.
          */}
          <div className="mb-2 flex min-h-11 items-center justify-between gap-3 sm:mb-1.5 sm:min-h-0 sm:gap-0">
            <label
              htmlFor="login-password"
              className="block text-[13px] font-semibold uppercase tracking-wide text-slate-600 sm:text-xs dark:text-slate-300"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="-mr-1 inline-flex min-h-11 shrink-0 items-center rounded-lg px-1 text-[13px] font-medium text-indigo-600 transition hover:text-indigo-500 sm:mr-0 sm:min-h-0 sm:px-0 sm:text-xs dark:text-indigo-400"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-3.5 pr-14 text-base text-slate-900 shadow-xs outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 sm:py-2.5 sm:pr-10 sm:text-sm dark:border-white/10 dark:bg-slate-900/70 dark:text-white dark:placeholder:text-slate-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-slate-400 transition hover:text-slate-700 active:scale-95 motion-reduce:active:scale-100 sm:h-8 sm:w-8 sm:rounded-lg dark:hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="h-5 w-5 sm:h-4 sm:w-4" /> : <Eye className="h-5 w-5 sm:h-4 sm:w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3.5 text-[15px]/5 font-semibold text-white shadow-md shadow-slate-900/15 transition hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60 motion-reduce:active:scale-100 sm:rounded-xl sm:py-2.5 sm:text-sm dark:bg-indigo-500 dark:shadow-indigo-500/25 dark:hover:bg-indigo-400"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>

        {isDevMockEnabled && (
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-3.5 py-2 text-[13px] text-indigo-800 sm:py-2.5 sm:text-xs dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-200">
            <div className="flex flex-wrap items-center justify-between gap-x-2">
              <span className="font-semibold">Demo account ready:</span>
              <button
                type="button"
                onClick={() => {
                  setEmail('judge@cadence.app');
                  setPassword('CadenceJudge2026!');
                  setError(null);
                }}
                className="-my-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-2 hover:text-indigo-600 sm:my-0 sm:min-h-0 dark:hover:text-white"
              >
                Fill credentials
              </button>
            </div>
            <div className="break-anywhere mt-0.5 opacity-80">
              judge@cadence.app · CadenceJudge2026!
            </div>
          </div>
        )}

        {ENABLE_OAUTH && (
          <>
            <div className="relative my-4 flex items-center">
              <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
              <span className="mx-3 shrink-0 text-xs font-medium text-slate-400">or</span>
              <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleOAuth('google')}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98] motion-reduce:active:scale-100 sm:min-h-0 sm:text-xs dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Google
              </button>
              <button
                type="button"
                onClick={() => handleOAuth('github')}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98] motion-reduce:active:scale-100 sm:min-h-0 sm:text-xs dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                GitHub
              </button>
            </div>
          </>
        )}
      </form>
    </AuthLayout>
  );
}
