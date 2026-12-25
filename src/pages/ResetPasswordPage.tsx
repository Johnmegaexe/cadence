import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { validatePassword } from '../lib/authErrors';

export function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const passErr = validatePassword(password, { isSignup: true });
    if (passErr) {
      setError(passErr);
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const res = await updatePassword(password);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    setDone(true);
    window.setTimeout(() => navigate('/app', { replace: true }), 1200);
  };

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password to secure your Cadence account."
    >
      {done ? (
        <div className="space-y-3 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 sm:h-12 sm:w-12 dark:bg-emerald-500/20 dark:text-emerald-300">
            <CheckCircle2 className="h-7 w-7 sm:h-6 sm:w-6" />
          </div>
          <p className="text-[15px] font-medium text-slate-700 sm:text-sm dark:text-slate-200">
            Password updated! Taking you to your workspace…
          </p>
          <Link
            to="/app"
            className="inline-flex min-h-11 items-center justify-center rounded-lg px-1.5 text-[15px] font-semibold text-indigo-600 transition active:scale-[0.98] motion-reduce:active:scale-100 sm:min-h-0 sm:px-0 sm:text-sm dark:text-indigo-400"
          >
            Go to workspace
          </Link>
        </div>
      ) : (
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
              htmlFor="new-password"
              className="mb-2 block text-[13px] font-semibold uppercase tracking-wide text-slate-600 sm:mb-1.5 sm:text-xs dark:text-slate-300"
            >
              New password
            </label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="next"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-base text-slate-900 shadow-xs outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 sm:py-2.5 sm:text-sm dark:border-white/10 dark:bg-slate-900/70 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="mb-2 block text-[13px] font-semibold uppercase tracking-wide text-slate-600 sm:mb-1.5 sm:text-xs dark:text-slate-300"
            >
              Confirm password
            </label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter your new password"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-base text-slate-900 shadow-xs outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 sm:py-2.5 sm:text-sm dark:border-white/10 dark:bg-slate-900/70 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3.5 text-[15px]/5 font-semibold text-white shadow-md transition hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60 motion-reduce:active:scale-100 sm:rounded-xl sm:py-2.5 sm:text-sm dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Updating…
              </>
            ) : (
              'Update password'
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
