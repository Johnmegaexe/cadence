import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  LayoutList,
  Loader2,
  Lock,
  LogOut,
  Monitor,
  Moon,
  Palette,
  Sun,
  Table2,
  UserRound,
} from 'lucide-react';
import { ModalBody, ModalHeader, ModalShell } from './ModalShell';
import { UserAvatar } from './UserAvatar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useIsMobileViewport } from '../hooks/useMediaQuery';
import { getPasswordStrength } from '../lib/authErrors';
import {
  AVATAR_ACCENTS,
  getAvatarAccentClass,
  type AvatarAccentId,
  type ThemeMode,
  type UserProfile,
  type ViewMode,
} from '../types/domain';

type TabId = 'profile' | 'appearance' | 'security';

const TABS: Array<{ id: TabId; label: string; icon: typeof UserRound }> = [
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'security', label: 'Security', icon: Lock },
];

const THEME_OPTIONS: Array<{ id: ThemeMode; label: string; icon: typeof Sun }> = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
];

/** Inputs and full-width buttons: 44px thumb target on phones, unchanged at `sm`. */
const FIELD_CLASS =
  'min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-base text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 sm:min-h-0 sm:text-sm dark:border-white/10 dark:bg-slate-900/70 dark:text-white';

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <span className="mb-1.5 block px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
      {children}
    </span>
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: Array<{ id: T; label: string; icon: typeof Sun }>;
  onChange: (next: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="grid gap-1 rounded-2xl bg-slate-200/65 p-1 dark:bg-white/8"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const Icon = option.icon;
        const active = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            aria-pressed={active}
            className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[13px] font-semibold transition active:scale-[0.97] sm:min-h-0 sm:text-xs ${
              active
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Account & preferences centre: display name, avatar colour, appearance,
 * default view, password and sign-out.
 *
 * Phones get a full-height sheet so switching tabs never resizes the panel
 * under your thumb; tablets and up keep the centred, content-hugging card.
 */
export function ProfileSettingsModal({
  open,
  onClose,
  user,
  stats,
  accent,
  onAccentChange,
  themeMode,
  onThemeModeChange,
  viewMode,
  onViewModeChange,
  showInstallButton,
  onInstallClick,
  onSignOut,
}: {
  open: boolean;
  onClose: () => void;
  user: UserProfile;
  stats: { lists: number; open: number; done: number };
  accent: AvatarAccentId;
  onAccentChange: (next: AvatarAccentId) => void;
  themeMode: ThemeMode;
  onThemeModeChange: (next: ThemeMode) => void;
  viewMode: ViewMode;
  onViewModeChange: (next: ViewMode) => void;
  showInstallButton: boolean;
  onInstallClick: () => void;
  onSignOut: () => void;
}) {
  const { updateProfile, updatePassword } = useAuth();
  const { showToast } = useToast();
  const isMobile = useIsMobileViewport();

  const [tab, setTab] = useState<TabId>('profile');
  const [name, setName] = useState(user.displayName);
  const [savingName, setSavingName] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTab('profile');
    setName(user.displayName);
    setNameError(null);
    setPassword('');
    setConfirmPassword('');
    setPasswordError(null);
    setEmailCopied(false);
  }, [open, user.displayName]);

  const strength = getPasswordStrength(password);
  const nameDirty = name.trim() !== user.displayName && name.trim().length > 0;

  const handleSaveName = async () => {
    const trimmed = name.trim();
    if (!trimmed || savingName) return;
    setSavingName(true);
    setNameError(null);
    const res = await updateProfile(trimmed);
    setSavingName(false);
    if (res.error) {
      setNameError(res.error);
      return;
    }
    showToast('Profile updated', { tone: 'success' });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(user.email);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 1800);
    } catch {
      showToast('Could not copy your email address.', { tone: 'error' });
    }
  };

  const handleChangePassword = async (event: FormEvent) => {
    event.preventDefault();
    if (savingPassword) return;
    setPasswordError(null);

    if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError('Both passwords must match.');
      return;
    }

    setSavingPassword(true);
    const res = await updatePassword(password);
    setSavingPassword(false);
    if (res.error) {
      setPasswordError(res.error);
      return;
    }
    setPassword('');
    setConfirmPassword('');
    showToast('Password updated', { tone: 'success' });
  };

  if (!open) return null;

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      ariaLabel="Profile settings"
      maxWidth="sm:max-w-lg"
      fullHeight
      // Phones keep focus on the sheet itself: auto-focusing the name field
      // would throw the keyboard up over the panel the moment it opens.
      initialFocusRef={isMobile ? undefined : nameRef}
    >
      <ModalHeader
        onClose={onClose}
        closeLabel="Close profile settings"
        title="Profile & settings"
        eyebrow={<span className="truncate normal-case tracking-normal">{user.email}</span>}
        icon={<UserAvatar user={user} accent={accent} size="md" />}
      />

      {/* Tabs — icon over label on phones so "Appearance" fits a 320px third */}
      <div className="shrink-0 px-4 pt-3 sm:px-6 sm:pt-4">
        <div
          role="tablist"
          aria-label="Settings sections"
          className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-200/65 p-1 dark:bg-white/8"
        >
          {TABS.map((entry) => {
            const Icon = entry.icon;
            const active = tab === entry.id;
            return (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(entry.id)}
                className={`flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[11px] font-semibold transition active:scale-[0.97] sm:min-h-0 sm:flex-row sm:gap-1.5 sm:px-2 sm:text-xs ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
                <span className="max-w-full truncate">{entry.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <ModalBody>
        {tab === 'profile' && (
          <div className="space-y-5">
            {/* Identity card */}
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/60 p-3.5 sm:gap-4 sm:p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <UserAvatar user={user} accent={accent} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="font-display truncate text-base font-bold text-slate-900 dark:text-white">
                  {user.displayName}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
              </div>
            </div>

            {/* Stats */}
            <div className="tabular-nums grid grid-cols-3 gap-2">
              {[
                { label: 'Lists', value: stats.lists },
                { label: 'Open', value: stats.open },
                { label: 'Completed', value: stats.done },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="min-w-0 rounded-2xl bg-slate-100/70 px-2 py-3 text-center sm:px-3 sm:py-2.5 dark:bg-white/[0.04]"
                >
                  <div className="font-display text-xl font-extrabold text-slate-900 sm:text-lg dark:text-white">
                    {stat.value}
                  </div>
                  <div className="truncate text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Display name */}
            <div>
              <SectionLabel>Display name</SectionLabel>
              {nameError && (
                <div
                  role="alert"
                  className="mb-2 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 sm:text-xs dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span className="min-w-0">{nameError}</span>
                </div>
              )}
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  ref={nameRef}
                  type="text"
                  value={name}
                  maxLength={60}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && nameDirty) void handleSaveName();
                  }}
                  aria-label="Display name"
                  placeholder="How should we greet you?"
                  className={`min-w-0 flex-1 ${FIELD_CLASS}`}
                />
                <button
                  type="button"
                  disabled={!nameDirty || savingName}
                  onClick={() => void handleSaveName()}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.98] disabled:opacity-40 sm:min-h-0 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  {savingName ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  Save
                </button>
              </div>
            </div>

            {/* Email */}
            <div>
              <SectionLabel>Email address</SectionLabel>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-100/60 px-3 py-1.5 sm:py-2.5 dark:border-white/10 dark:bg-white/[0.04]">
                <span className="min-w-0 truncate text-sm text-slate-600 dark:text-slate-300">
                  {user.email}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  aria-label="Copy email address"
                  className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-slate-500 transition hover:bg-white hover:text-slate-900 active:scale-95 sm:min-h-0 sm:px-2 sm:py-1 sm:text-[11px] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  {emailCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {emailCopied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="mt-1 px-1 text-xs text-slate-400 sm:text-[11px] dark:text-slate-500">
                Your email is your sign-in ID and can&rsquo;t be changed here.
              </p>
            </div>
          </div>
        )}

        {tab === 'appearance' && (
          <div className="space-y-5">
            <div>
              <SectionLabel>Theme</SectionLabel>
              <Segmented
                ariaLabel="Theme"
                value={themeMode}
                options={THEME_OPTIONS}
                onChange={onThemeModeChange}
              />
              <p className="mt-1 px-1 text-xs text-slate-400 sm:text-[11px] dark:text-slate-500">
                System follows your device&rsquo;s light or dark setting automatically.
              </p>
            </div>

            <div>
              <SectionLabel>Default task layout</SectionLabel>
              <Segmented
                ariaLabel="Default task layout"
                value={viewMode}
                options={[
                  { id: 'list' as ViewMode, label: 'List', icon: LayoutList },
                  { id: 'table' as ViewMode, label: 'Table', icon: Table2 },
                ]}
                onChange={onViewModeChange}
              />
            </div>

            <div>
              <SectionLabel>Avatar colour</SectionLabel>
              {/*
                One tidy row of six on a phone — the swatch fills its grid cell
                and `.touch-target` lifts the hit area to 44px without making
                the circles collide. `sm:` hands back the original wrap layout.
              */}
              <div className="grid grid-cols-6 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
                {AVATAR_ACCENTS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onAccentChange(option.id)}
                    aria-label={`${option.label} avatar colour`}
                    aria-pressed={accent === option.id}
                    className={`touch-target flex aspect-square w-full items-center justify-center rounded-full bg-gradient-to-br transition active:scale-90 sm:aspect-auto sm:h-10 sm:w-10 ${getAvatarAccentClass(
                      option.id,
                    )} ${
                      accent === option.id
                        ? 'ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    {accent === option.id && (
                      <Check className="h-4 w-4 stroke-[3] text-white" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {showInstallButton && (
              <div>
                <SectionLabel>Install</SectionLabel>
                <button
                  type="button"
                  onClick={() => {
                    onInstallClick();
                    onClose();
                  }}
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-indigo-200/80 bg-indigo-50/80 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 active:scale-[0.98] sm:min-h-0 dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  Install Cadence on this device
                </button>
              </div>
            )}
          </div>
        )}

        {tab === 'security' && (
          <div className="space-y-5">
            <form onSubmit={handleChangePassword}>
              <SectionLabel>Change password</SectionLabel>
              {passwordError && (
                <div
                  role="alert"
                  className="mb-2 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 sm:text-xs dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span className="min-w-0">{passwordError}</span>
                </div>
              )}

              <div className="space-y-2">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  aria-label="New password"
                  placeholder="New password"
                  className={FIELD_CLASS}
                />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  aria-label="Confirm new password"
                  placeholder="Confirm new password"
                  className={FIELD_CLASS}
                />
              </div>

              {password && (
                <div className="mt-2 flex items-center gap-2 px-1">
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className={`h-full rounded-full transition-all ${strength.barClass}`}
                      style={{ width: `${(strength.score / 4) * 100}%` }}
                    />
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-slate-500 sm:text-[11px] dark:text-slate-400">
                    {strength.label}
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={!password || !confirmPassword || savingPassword}
                className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.98] disabled:opacity-40 sm:min-h-0 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                {savingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                Update password
              </button>
              <p className="mt-1 px-1 text-xs text-slate-400 sm:text-[11px] dark:text-slate-500">
                If you signed in with Google or GitHub, set a password here to also sign in by email.
              </p>
            </form>

            <div className="border-t border-slate-200/70 pt-4 dark:border-white/10">
              <SectionLabel>Session</SectionLabel>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSignOut();
                }}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 active:scale-[0.98] sm:min-h-0 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                Sign out of Cadence
              </button>
            </div>
          </div>
        )}
      </ModalBody>
    </ModalShell>
  );
}
