import { AlertTriangle, Terminal } from 'lucide-react';
import { CadenceLogo } from '../components/BrandLogo';

export function ConfigErrorPage() {
  return (
    <div className="antigravity-mesh flex min-h-dvh items-center justify-center p-6">
      <div className="glass-card max-w-lg rounded-3xl border border-amber-200/80 p-8 dark:border-amber-500/30">
        <div className="mb-5 flex items-center justify-between">
          <CadenceLogo size={38} showWordmark />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">
            <AlertTriangle className="h-3.5 w-3.5" />
            Setup required
          </span>
        </div>

        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Supabase environment variables are missing
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Cadence stores all accounts, lists, and tasks securely on Supabase. Add these two
          variables to your Cloudflare Workers build settings or local{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">.env.local</code>{' '}
          file and redeploy:
        </p>

        <div className="mt-4 rounded-2xl bg-slate-900 p-4 font-mono text-xs text-slate-100">
          <div className="mb-2 flex items-center gap-2 text-slate-400">
            <Terminal className="h-3.5 w-3.5" />
            <span>Environment variables</span>
          </div>
          <div>VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co</div>
          <div>VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY</div>
        </div>

        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
          Production builds never fall back to browser-only storage so user data always stays
          persisted and protected. See <strong>README.md</strong> for the 5-minute setup guide.
        </p>
      </div>
    </div>
  );
}
