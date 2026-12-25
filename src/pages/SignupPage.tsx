import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { getPasswordStrength, validateEmail, validatePassword } from '../lib/authErrors';

export function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNeedsConfirmation(false);

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    const passErr = validatePassword(password, { isSignup: true });
    if (passErr) {
      setError(passErr);
      return;
    }

    setSubmitting(true);
    const res = await signUp(email, password, displayName);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    if (res.needsEmailConfirmation) {
      setNeedsConfirmation(true);
      return;
    }
    navigate('/app', { replace: true });
  };

  return (
    <AuthLayout
      title="Create your workspace"
      subtitle="Start organizing with clarity in less than ten seconds."
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            className="inline-flex min-h-11 items-center rounded-lg px-1.5 font-semibold text-indigo-600 transition hover:text-indigo-500 active:scale-[0.98] motion-reduce:active:scale-100 sm:min-h-0 sm:px-0 dark:text-indigo-400"
          >
            Sign in
          </Link>
        </>
      }
    >
      {needsConfirmation ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 sm:h-12 sm:w-12 dark:bg-emerald-500/20 dark:text-emerald-300">
            <CheckCircle2 className="h-7 w-7 sm:h-6 sm:w-6" />
          </div>
          <h3 className="font-display text-xl font-bold text-slate-900 sm:text-lg dark:text-white">
            Check your inbox
          </h3>
          <p className="text-[15px]/relaxed text-slate-500 sm:text-sm/relaxed dark:text-slate-400">
            We sent a confirmation link to{' '}
            <strong className="break-anywhere text-slate-800 dark:text-slate-200">{email}</strong>.
            Click it to activate your account and sign in.
          </p>
          <Link
            to="/login"
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3.5 text-[15px]/5 font-semibold text-white transition hover:bg-slate-800 active:scale-[0.98] motion-reduce:active:scale-100 sm:w-auto sm:rounded-xl sm:py-2.5 sm:text-sm dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            Back to sign in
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
              htmlFor="signup-name"
              className="mb-2 block text-[13px] font-semibold uppercase tracking-wide text-slate-600 sm:mb-1.5 sm:text-xs dark:text-slate-300"
            >
              Name <span className="font-normal normal-case text-slate-400">(optional)</span>
            </label>
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              autoCapitalize="words"
              enterKeyHint="next"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Alex Rivera"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-base text-slate-900 shadow-xs outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 sm:py-2.5 sm:text-sm dark:border-white/10 dark:bg-slate-900/70 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="mb-2 block text-[13px] font-semibold uppercase tracking-wide text-slate-600 sm:mb-1.5 sm:text-xs dark:text-slate-300"
            >
              Email
            </label>
            <input
              id="signup-email"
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
            <label
              htmlFor="signup-password"
              className="mb-2 block text-[13px] font-semibold uppercase tracking-wide text-slate-600 sm:mb-1.5 sm:text-xs dark:text-slate-300"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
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

            {password.length > 0 && (
              <div className="mt-2.5 sm:mt-2">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-1.5 flex-1 rounded-full transition-colors sm:h-1 ${
                        step <= strength.score
                          ? strength.barClass
                          : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-[13px] font-medium text-slate-500 sm:mt-1 sm:text-[11px] dark:text-slate-400">
                  Strength: {strength.label}
                </p>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3.5 text-[15px]/5 font-semibold text-white shadow-md shadow-slate-900/15 transition hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60 motion-reduce:active:scale-100 sm:rounded-xl sm:py-2.5 sm:text-sm dark:bg-indigo-500 dark:shadow-indigo-500/25 dark:hover:bg-indigo-400"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating account…
              </>
            ) : (
              <>
                Create account
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </>
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
