import { useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { ModalBody, ModalShell } from './ModalShell';
import { useIsMobileViewport } from '../hooks/useMediaQuery';

/**
 * Destructive-action confirmation.
 *
 * Built on `ModalShell`, so phones get a draggable bottom sheet with safe-area
 * padding, scroll lock and a focus trap, while tablets and up keep the centered
 * glass card. The actions stack full-width on a phone with the confirm on top —
 * that leaves Cancel in the thumb zone, so the easiest tap is the safe one.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  destructive = true,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const isMobile = useIsMobileViewport();

  if (!open) return null;

  // Shared button metrics: a 48px full-width target on phones, the original
  // compact pill from `sm` up.
  const actionBase =
    'tap-scale inline-flex min-h-12 w-full items-center justify-center rounded-2xl px-4 py-3 text-[15px] font-semibold sm:min-h-0 sm:w-auto sm:rounded-xl sm:py-2 sm:text-sm';

  return (
    <ModalShell
      open={open}
      onClose={onCancel}
      ariaLabel={title}
      maxWidth="sm:max-w-sm"
      // Desktop parks focus on Cancel so a stray Enter can never confirm a
      // destructive action. Phones keep ModalShell's panel focus — focusing a
      // button there only paints a ring nobody asked for.
      initialFocusRef={isMobile ? undefined : cancelRef}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-2.5">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className={`${actionBase} border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`${actionBase} text-white shadow-sm transition ${
              destructive ? 'bg-rose-600 hover:bg-rose-500' : 'bg-indigo-600 hover:bg-indigo-500'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      }
    >
      <ModalBody>
        <div className="flex items-start justify-between gap-3">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl sm:h-10 sm:w-10 ${
              destructive
                ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300'
                : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300'
            }`}
          >
            <AlertTriangle className="h-6 w-6 sm:h-5 sm:w-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="-mr-2 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 active:scale-95 sm:-mr-1.5 sm:h-9 sm:w-9 dark:hover:bg-white/10 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5 sm:h-4 sm:w-4" aria-hidden="true" />
          </button>
        </div>

        <h2
          id="confirm-dialog-title"
          className="break-anywhere font-display mt-3 text-lg font-bold text-slate-900 sm:mt-4 dark:text-white"
        >
          {title}
        </h2>
        <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
          {description}
        </p>
      </ModalBody>
    </ModalShell>
  );
}
