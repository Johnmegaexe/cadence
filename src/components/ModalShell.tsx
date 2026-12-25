import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useIsMobileViewport } from '../hooks/useMediaQuery';
import { useScrollLock, useSheetDrag } from '../hooks/useDismiss';

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Premium overlay primitive.
 *
 * - Phones: a bottom sheet that can be flicked down to dismiss, with a
 *   grabber, home-indicator safe-area padding, and a height that shrinks so
 *   the on-screen keyboard never covers the content or a sticky footer.
 * - Tablets & up: a centered glass card.
 *
 * Handles portalling, backdrop dismiss, Escape, scroll lock and focus
 * trapping.
 *
 * Compose it as `<ModalShell><ModalHeader/><ModalBody/><ModalFooter/></ModalShell>`
 * — the header and footer stay put while only the body scrolls.
 */
export function ModalShell({
  open,
  onClose,
  ariaLabel,
  children,
  maxWidth = 'sm:max-w-lg',
  initialFocusRef,
  fullHeight = false,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  children: React.ReactNode;
  maxWidth?: string;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** Phones only: pin the sheet to ~92dvh instead of hugging its content. */
  fullHeight?: boolean;
  /** Convenience for a pinned action bar; same as rendering `<ModalFooter>`. */
  footer?: React.ReactNode;
}) {
  const isMobile = useIsMobileViewport();
  const panelRef = useRef<HTMLDivElement>(null);
  // Read inside the focus effect without making a rotation re-run it (which
  // would bounce focus back to the trigger mid-session).
  const isMobileRef = useRef(isMobile);
  isMobileRef.current = isMobile;

  const drag = useSheetDrag({ enabled: open && isMobile, onDismiss: onClose });

  useScrollLock(open);

  // Escape to close + rudimentary focus trap
  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => {
      if (initialFocusRef?.current) {
        initialFocusRef.current.focus();
        return;
      }
      // On a phone, grabbing the first focusable would pop the keyboard open
      // (or highlight the close button) the instant the sheet appears. Park
      // focus on the panel instead — the trap below still works.
      if (isMobileRef.current) {
        panelRef.current?.focus({ preventScroll: true });
        return;
      }
      const first = panelRef.current?.querySelector<HTMLElement>(FOCUSABLE);
      first?.focus({ preventScroll: true });
    }, 40);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        // Bubble phase on purpose: an open popover dismisses itself during the
        // capture phase and stops propagation, so Escape closes the dropdown
        // first and only reaches the modal on a second press.
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, onClose, initialFocusRef]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className="overlay-root z-[95]" role="dialog" aria-modal="true" aria-label={ariaLabel}>
      <div
        className="animate-fade-in absolute inset-0 touch-none bg-slate-950/45 backdrop-blur-sm"
        style={drag.backdropStyle}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        style={drag.panelStyle}
        className={`glass-card animate-sheet-up sm:animate-float-in relative flex w-full flex-col overflow-hidden rounded-t-[28px] border border-white/70 shadow-2xl outline-none sm:rounded-3xl dark:border-white/10 ${
          fullHeight ? 'sheet-h-full' : 'sheet-h-auto'
        } ${maxWidth}`}
      >
        {/* Grab handle — flick down to dismiss on touch devices */}
        {isMobile && (
          <div
            className="flex shrink-0 cursor-grab touch-none select-none justify-center pb-1.5 pt-3 active:cursor-grabbing"
            {...drag.handleProps}
            aria-hidden="true"
          >
            <span
              className={`h-1.5 rounded-full transition-all duration-200 motion-reduce:transition-none ${
                drag.dragging
                  ? 'w-14 bg-slate-400 dark:bg-white/40'
                  : 'w-11 bg-slate-300 dark:bg-white/20'
              }`}
            />
          </div>
        )}

        {children}
        {footer ? <ModalFooter>{footer}</ModalFooter> : null}
      </div>
    </div>,
    document.body,
  );
}

/** Sticky modal header with title, optional eyebrow line and a close button. */
export function ModalHeader({
  icon,
  eyebrow,
  title,
  onClose,
  closeLabel = 'Close dialog',
}: {
  icon?: React.ReactNode;
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  onClose: () => void;
  closeLabel?: string;
}) {
  return (
    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200/70 px-4 py-2 sm:items-start sm:gap-3 sm:px-6 sm:py-4 dark:border-white/10">
      <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
        {icon}
        <div className="min-w-0 flex-1">
          {eyebrow && (
            <div className="mb-0.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
              {eyebrow}
            </div>
          )}
          <h2 className="font-display truncate text-base font-bold text-slate-900 sm:text-lg dark:text-white">
            {title}
          </h2>
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="-mr-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 active:scale-95 sm:-mr-1 sm:h-9 sm:w-9 dark:hover:bg-white/10 dark:hover:text-slate-200"
      >
        <svg viewBox="0 0 20 20" className="h-5 w-5 sm:h-4.5 sm:w-4.5" fill="none" aria-hidden="true">
          <path
            d="M5 5l10 10M15 5L5 15"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}

/** Scrollable modal body with safe-area aware bottom padding. */
export function ModalBody({ children }: { children: React.ReactNode }) {
  return (
    <div className="sheet-body soft-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-5 sm:pb-6">
      {children}
    </div>
  );
}

/**
 * Action bar pinned below the scrolling body, above the home indicator.
 * Render it as the LAST child of `ModalShell` (or pass it via the `footer`
 * prop) — never inside `ModalBody`, or it will scroll away.
 */
export function ModalFooter({ children }: { children: React.ReactNode }) {
  return (
    <div className="sheet-footer shrink-0 border-t border-slate-200/70 bg-white/55 px-4 pb-[max(0.875rem,env(safe-area-inset-bottom))] pt-3 sm:px-6 sm:pb-4 dark:border-white/10 dark:bg-slate-900/35">
      {children}
    </div>
  );
}
