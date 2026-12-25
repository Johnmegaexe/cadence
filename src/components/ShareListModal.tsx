import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Loader2, Trash2, UserPlus, Users, X } from 'lucide-react';
import { getBackend } from '../lib/backend';
import { validateEmail } from '../lib/authErrors';
import { useToast } from '../context/ToastContext';
import type { ListShare, ShareRole, TodoList } from '../types/domain';

export function ShareListModal({
  list,
  open,
  onClose,
}: {
  list: TodoList | null;
  open: boolean;
  onClose: () => void;
}) {
  const { showToast } = useToast();
  const [shares, setShares] = useState<ListShare[]>([]);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<ShareRole>('editor');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadShares = useCallback(async () => {
    if (!list || list.isShared) return;
    setLoading(true);
    try {
      const data = await getBackend().getListShares(list.id);
      setShares(data);
    } catch {
      setShares([]);
    } finally {
      setLoading(false);
    }
  }, [list]);

  useEffect(() => {
    if (open && list) {
      setEmail('');
      setError(null);
      void loadShares();
    }
  }, [open, list, loadShares]);

  if (!open || !list) return null;

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const err = validateEmail(email);
    if (err) {
      setError(err);
      return;
    }

    setSubmitting(true);
    try {
      const created = await getBackend().shareListByEmail(list.id, email, role);
      setShares((prev) => {
        const filtered = prev.filter((s) => s.sharedWithUserId !== created.sharedWithUserId);
        return [...filtered, created];
      });
      setEmail('');
      showToast(`Shared "${list.name}" with ${created.email}`, { tone: 'success' });
    } catch (inviteErr) {
      setError(inviteErr instanceof Error ? inviteErr.message : 'Could not share list.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (share: ListShare) => {
    try {
      await getBackend().removeListShare(share.id);
      setShares((prev) => prev.filter((s) => s.id !== share.id));
      showToast(`Removed ${share.email}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not remove collaborator.', {
        tone: 'error',
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Share ${list.name}`}
      onClick={onClose}
    >
      <div
        className="glass-card animate-float-in w-full max-w-md rounded-3xl border border-white/70 p-6 shadow-2xl dark:border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Share &ldquo;{list.name}&rdquo;
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Invite another Cadence user to collaborate
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleInvite} className="space-y-3">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="teammate@example.com"
              aria-label="Collaborator email"
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-slate-900/70 dark:text-white"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as ShareRole)}
              aria-label="Collaborator permission"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-200"
            >
              <option value="editor">Can edit</option>
              <option value="viewer">View only</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
            Share list
          </button>
        </form>

        <div className="mt-5 border-t border-slate-200/70 pt-4 dark:border-white/10">
          <h4 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            People with access
          </h4>
          {loading ? (
            <p className="py-3 text-center text-xs text-slate-400">Loading collaborators…</p>
          ) : shares.length === 0 ? (
            <p className="rounded-2xl bg-slate-100/70 px-3 py-3 text-center text-xs text-slate-500 dark:bg-white/5 dark:text-slate-400">
              Only you have access to this list right now.
            </p>
          ) : (
            <ul className="space-y-2">
              {shares.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-slate-100/70 px-3 py-2 text-sm dark:bg-white/5"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-slate-800 dark:text-slate-100">
                      {s.email}
                    </div>
                    <div className="text-[11px] capitalize text-slate-500 dark:text-slate-400">
                      {s.role === 'editor' ? 'Can edit tasks' : 'View only'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove(s)}
                    aria-label={`Remove ${s.email}`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-500/20 dark:hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
