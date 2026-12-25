import type { ReactNode } from 'react';
import { ArrowDown, Check, Download, Monitor, PlusSquare, Share, Smartphone } from 'lucide-react';
import { CadenceLogo } from './BrandLogo';
import { ModalBody, ModalHeader, ModalShell } from './ModalShell';

/** A referenced piece of browser chrome, drawn as a little inline key. */
function InlineKey({ children }: { children: ReactNode }) {
  return (
    <span className="mx-1 inline-flex h-6 w-6 items-center justify-center rounded-lg border border-slate-300/80 bg-white align-middle text-indigo-600 shadow-xs dark:border-white/15 dark:bg-slate-800 dark:text-indigo-300">
      {children}
    </span>
  );
}

const PERKS = ['Full screen', 'Works offline', 'Own app icon'];

/**
 * Install guide for the PWA.
 *
 * This is the most phone-critical dialog in the app — on iOS it is the only
 * path to a home-screen install — so on a phone it renders as a bottom sheet
 * with a home-screen preview of the icon, roomy numbered steps and a pinned
 * full-width dismiss button. Desktop keeps the centered card.
 */
export function PwaInstallModal({
  open,
  isIos,
  onClose,
}: {
  open: boolean;
  isIos: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      ariaLabel="Install Cadence app"
      maxWidth="sm:max-w-md"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="tap-scale min-h-12 w-full rounded-2xl bg-slate-900 px-4 py-3 text-[15px] font-semibold text-white transition hover:bg-slate-800 sm:min-h-0 sm:rounded-xl sm:py-2.5 sm:text-sm dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          Got it
        </button>
      }
    >
      <ModalHeader
        onClose={onClose}
        closeLabel="Close install guide"
        title="Install Cadence"
        eyebrow={
          <span className="truncate">{isIos ? 'Safari · iPhone & iPad' : 'Chrome, Edge & Android'}</span>
        }
        icon={
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-600 sm:h-9 sm:w-9 sm:rounded-xl dark:text-indigo-300">
            {isIos ? (
              <Smartphone className="h-5 w-5 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
            ) : (
              <Download className="h-5 w-5 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
            )}
          </div>
        }
      />

      <ModalBody>
        {/* Home-screen preview: the exact tile the install produces */}
        <div className="mb-4 flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white/60 p-3.5 sm:gap-3 sm:p-3 dark:border-white/10 dark:bg-white/[0.03]">
          <CadenceLogo size={44} className="shrink-0" />
          <div className="min-w-0">
            <p className="font-display text-[15px] font-bold text-slate-900 sm:text-sm dark:text-white">
              Cadence
            </p>
            <p className="text-[13px] leading-snug text-slate-500 sm:text-xs dark:text-slate-400">
              Runs like a native app on your home screen
            </p>
          </div>
        </div>

        <ul className="mb-4 flex flex-wrap gap-1.5">
          {PERKS.map((perk) => (
            <li
              key={perk}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-500/10 px-2.5 py-1 text-[12px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200"
            >
              <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
              {perk}
            </li>
          ))}
        </ul>

        {isIos ? (
          <>
            <ol className="space-y-2.5 text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-3 rounded-2xl bg-slate-100/80 p-3.5 sm:p-3 dark:bg-white/5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white shadow-sm sm:h-6 sm:w-6">
                  1
                </span>
                <span className="min-w-0 text-[15px] leading-relaxed sm:text-sm">
                  Tap the{' '}
                  <InlineKey>
                    <Share className="h-3.5 w-3.5" aria-hidden="true" />
                  </InlineKey>{' '}
                  <strong>Share</strong> button in Safari&apos;s toolbar.
                </span>
              </li>
              <li className="flex items-start gap-3 rounded-2xl bg-slate-100/80 p-3.5 sm:p-3 dark:bg-white/5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white shadow-sm sm:h-6 sm:w-6">
                  2
                </span>
                <span className="min-w-0 text-[15px] leading-relaxed sm:text-sm">
                  Scroll down and select{' '}
                  <InlineKey>
                    <PlusSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  </InlineKey>{' '}
                  <strong>Add to Home Screen</strong>.
                </span>
              </li>
              <li className="flex items-start gap-3 rounded-2xl bg-slate-100/80 p-3.5 sm:p-3 dark:bg-white/5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white shadow-sm sm:h-6 sm:w-6">
                  3
                </span>
                <span className="min-w-0 text-[15px] leading-relaxed sm:text-sm">
                  Tap <strong>Add</strong> — Cadence opens full-screen with its own app icon.
                </span>
              </li>
            </ol>

            <p className="mt-3 flex items-start gap-2 rounded-2xl border border-dashed border-indigo-300/70 bg-indigo-50/70 px-3.5 py-3 text-[13px] leading-relaxed text-indigo-900 sm:text-xs dark:border-indigo-400/25 dark:bg-indigo-500/10 dark:text-indigo-200">
              <ArrowDown className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                On iPhone the Share button sits in the toolbar at the bottom of the screen — on iPad
                it is in the top-right corner.
              </span>
            </p>
          </>
        ) : (
          <div className="flex flex-col gap-2.5 text-slate-600 dark:text-slate-300">
            {/* Phones meet the Android recipe first; desktop keeps browser-first order. */}
            <div className="order-1 flex items-start gap-3 rounded-2xl bg-slate-100/80 p-3.5 sm:order-2 sm:p-3 dark:bg-white/5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 sm:h-8 sm:w-8 dark:text-indigo-300">
                <Smartphone className="h-4.5 w-4.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </span>
              <p className="min-w-0 text-[15px] leading-relaxed sm:text-sm">
                <strong>Android Chrome:</strong> Tap the three-dot menu and choose{' '}
                <strong>Add to Home screen</strong> or <strong>Install app</strong>.
              </p>
            </div>
            <div className="order-2 flex items-start gap-3 rounded-2xl bg-slate-100/80 p-3.5 sm:order-1 sm:p-3 dark:bg-white/5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 sm:h-8 sm:w-8 dark:text-indigo-300">
                <Monitor className="h-4.5 w-4.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </span>
              <p className="min-w-0 text-[15px] leading-relaxed sm:text-sm">
                <strong>Chrome / Edge (Desktop):</strong> Click the install icon in the right side
                of your address bar, or open the browser menu and select{' '}
                <strong>Install Cadence</strong>.
              </p>
            </div>
          </div>
        )}
      </ModalBody>
    </ModalShell>
  );
}
