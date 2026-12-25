import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { validateEmail } from '../lib/authErrors';

export function ForgotPasswordPage() {
  const { resetPasswordForEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    setSubmitting(true);
    const res = await resetPasswordForEmail(email);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    setSent(true);
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email and we'll send you a secure reset link."
      footer={
        <Link
          to="/login"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1.5 font-semibold text-indigo-600 transition hover:text-indigo-500 active:scale-[0.98] motion-reduce:active:scale-100 sm:min-h-0 sm:px-0 dark:text-indigo-400"
        >
          <ArrowLeft className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
          Back to sign in
        </Link>
      }
    >
      {sent ? (
        <div className="space-y-3 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 sm:h-12 sm:w-12 dark:bg-emerald-500/20 dark:text-emerald-300">
            <CheckCircle2 className="h-7 w-7 sm:h-6 sm:w-6" />
          </div>
          <p className="text-[15px]/relaxed text-slate-600 sm:text-sm/relaxed dark:text-slate-300">
            If an account exists for <strong className="break-anywhere">{email}</strong>, a password
            reset link is on its way. Check your spam folder if it doesn&apos;t appear within a
            minute.
          </p>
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
              htmlFor="reset-email"
              className="mb-2 block text-[13px] font-semibold uppercase tracking-wide text-slate-600 sm:mb-1.5 sm:text-xs dark:text-slate-300"
            >
              Email
            </label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-base text-slate-900 shadow-xs outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 sm:py-2.5 sm:text-sm dark:border-white/10 dark:bg-slate-900/70 dark:text-white dark:placeholder:text-slate-500"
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
                Sending link…
              </>
            ) : (
              'Send reset link'
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
