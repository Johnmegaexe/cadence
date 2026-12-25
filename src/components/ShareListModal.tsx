import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Loader2, Trash2, UserPlus, Users } from 'lucide-react';
import { getBackend } from '../lib/backend';
import { validateEmail } from '../lib/authErrors';
import { useToast } from '../context/ToastContext';
import { ModalBody, ModalHeader, ModalShell } from './ModalShell';
import type { ListShare, ShareRole, TodoList } from '../types/domain';

/**
 * Collaborator management for one list.
 *
 * Phones get the shared bottom-sheet treatment from `ModalShell`: the invite
 * row stacks, every control is a 48px target, the email field renders at 16px
 * so iOS never zooms on focus, and long addresses truncate instead of widening
 * the sheet.
 */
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
    <ModalShell
      open={open}
      onClose={onClose}
      ariaLabel={`Share ${list.name}`}
      maxWidth="sm:max-w-md"
    >
      <ModalHeader
        onClose={onClose}
        closeLabel="Close share dialog"
        title={<>Share &ldquo;{list.name}&rdquo;</>}
        icon={
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-600 sm:h-9 sm:w-9 dark:text-indigo-300">
            <Users className="h-5 w-5 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
          </div>
        }
      />

      <ModalBody>
        <p className="mb-3 text-[13px] text-slate-500 sm:text-xs dark:text-slate-400">
          Invite another Cadence user to collaborate
        </p>

        <form onSubmit={handleInvite} className="space-y-3">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-[13px] text-rose-700 sm:py-2 sm:text-xs dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              <span className="break-anywhere min-w-0">{error}</span>
            </div>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="teammate@example.com"
              aria-label="Collaborator email"
              className="min-h-12 w-full min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 sm:min-h-0 sm:px-3 sm:py-2 sm:text-sm dark:border-white/10 dark:bg-slate-900/70 dark:text-white"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as ShareRole)}
              aria-label="Collaborator permission"
              className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-base font-medium text-slate-700 outline-none transition focus:border-indigo-500 sm:min-h-0 sm:w-auto sm:shrink-0 sm:px-3 sm:py-2 sm:text-sm dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-200"
            >
              <option value="editor">Can edit</option>
              <option value="viewer">View only</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="tap-scale flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-[15px] font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60 sm:min-h-0 sm:py-2.5 sm:text-sm dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            )}
            Share list
          </button>
        </form>

        <div className="mt-5 border-t border-slate-200/70 pt-4 dark:border-white/10">
          <h4 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            People with access
          </h4>
          {loading ? (
            <p className="py-3 text-center text-[13px] text-slate-400 sm:text-xs">
              Loading collaborators…
            </p>
          ) : shares.length === 0 ? (
            <p className="rounded-2xl bg-slate-100/70 px-3 py-4 text-center text-[13px] text-slate-500 sm:py-3 sm:text-xs dark:bg-white/5 dark:text-slate-400">
              Only you have access to this list right now.
            </p>
          ) : (
            <ul className="space-y-2">
              {shares.map((s) => (
                <li
                  key={s.id}
                  className="flex min-h-14 items-center justify-between gap-2 rounded-2xl bg-slate-100/70 px-3 py-2.5 text-[15px] sm:min-h-0 sm:py-2 sm:text-sm dark:bg-white/5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium text-slate-800 dark:text-slate-100">
                      {s.email}
                    </div>
                    <div className="truncate text-xs capitalize text-slate-500 sm:text-[11px] dark:text-slate-400">
                      {s.role === 'editor' ? 'Can edit tasks' : 'View only'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove(s)}
                    aria-label={`Remove ${s.email}`}
                    className="-mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-100 hover:text-rose-600 active:scale-95 sm:mr-0 sm:h-9 sm:w-9 dark:hover:bg-rose-500/20 dark:hover:text-rose-300"
                  >
                    <Trash2 className="h-4.5 w-4.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </ModalBody>
    </ModalShell>
  );
}
