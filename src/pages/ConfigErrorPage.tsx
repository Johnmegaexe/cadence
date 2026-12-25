import { AlertTriangle, Terminal } from 'lucide-react';
import { CadenceLogo } from '../components/BrandLogo';

export function ConfigErrorPage() {
  return (
    /*
     * `my-auto` on the card instead of `items-center` on the shell: on a 320px
     * phone this content is taller than the viewport, and a centred flex item
     * would have its top edge clipped out of the scroll range.
     */
    <div className="antigravity-mesh flex min-h-dvh justify-center px-4 pb-10 pt-8 sm:p-6">
      <div className="glass-card my-auto w-full max-w-lg rounded-[28px] border border-amber-200/80 p-5 sm:rounded-3xl sm:p-8 dark:border-amber-500/30">
        <div className="mb-5 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-0">
          <CadenceLogo size={38} showWordmark />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            Setup required
          </span>
        </div>

        <h1 className="font-display text-[22px]/[1.2] font-bold text-slate-900 sm:text-xl dark:text-white">
          Supabase environment variables are missing
        </h1>
        <p className="mt-2 text-[15px]/relaxed text-slate-600 sm:text-sm/relaxed dark:text-slate-300">
          Cadence stores all accounts, lists, and tasks securely on Supabase. Add these two
          variables to your Cloudflare Workers build settings or local{' '}
          <code className="break-anywhere rounded bg-slate-100 px-1.5 py-0.5 text-[13px] sm:text-xs dark:bg-slate-800">
            .env.local
          </code>{' '}
          file and redeploy:
        </p>

        {/* Long env lines wrap instead of forcing the 320px layout wide */}
        <div className="mt-4 rounded-2xl bg-slate-900 p-4 font-mono text-[11px] text-slate-100 sm:text-xs">
          <div className="mb-2 flex items-center gap-2 text-slate-400">
            <Terminal className="h-3.5 w-3.5 shrink-0" />
            <span>Environment variables</span>
          </div>
          <div className="break-anywhere">VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co</div>
          <div className="break-anywhere">VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY</div>
        </div>

        <p className="mt-4 text-[13px] text-slate-500 sm:text-xs dark:text-slate-400">
          Production builds never fall back to browser-only storage so user data always stays
          persisted and protected. See <strong>README.md</strong> for the 5-minute setup guide.
        </p>
      </div>
    </div>
  );
}
