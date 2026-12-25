import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useIsMobileViewport } from '../hooks/useMediaQuery';
import { useScrollLock } from '../hooks/useDismiss';

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Premium overlay primitive.
 *
 * - Phones: a bottom sheet that can be flicked down to dismiss, with a grabber
 *   and home-indicator safe-area padding.
 * - Tablets & up: a centered glass card.
 *
 * Handles portalling, backdrop dismiss, Escape, scroll lock and focus trapping.
 */
export function ModalShell({
  open,
  onClose,
  ariaLabel,
  children,
  maxWidth = 'sm:max-w-lg',
  initialFocusRef,
}: {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  children: React.ReactNode;
  maxWidth?: string;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
}) {
  const isMobile = useIsMobileViewport();
  const panelRef = useRef<HTMLDivElement>(null);
  const [dragY, setDragY] = useState(0);
  const dragStart = useRef<number | null>(null);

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
      const first = panelRef.current?.querySelector<HTMLElement>(FOCUSABLE);
      first?.focus();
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
      previouslyFocused?.focus?.();
    };
  }, [open, onClose, initialFocusRef]);

  useEffect(() => {
    if (!open) setDragY(0);
  }, [open]);

  const onGrabberStart = useCallback((event: React.TouchEvent) => {
    dragStart.current = event.touches[0].clientY;
  }, []);

  const onGrabberMove = useCallback((event: React.TouchEvent) => {
    if (dragStart.current === null) return;
    const delta = event.touches[0].clientY - dragStart.current;
    setDragY(delta > 0 ? delta : delta / 6);
  }, []);

  const onGrabberEnd = useCallback(() => {
    dragStart.current = null;
    setDragY((current) => {
      if (current > 110) onClose();
      return 0;
    });
  }, [onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[95] flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      <div
        className="animate-fade-in absolute inset-0 bg-slate-950/45 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        style={dragY ? { transform: `translateY(${dragY}px)`, transition: 'none' } : undefined}
        className={`glass-card animate-sheet-up sm:animate-float-in relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] border border-white/70 shadow-2xl sm:max-h-[88vh] sm:rounded-3xl dark:border-white/10 ${maxWidth}`}
      >
        {/* Grab handle — flick down to dismiss on touch devices */}
        {isMobile && (
          <div
            className="flex shrink-0 cursor-grab touch-none justify-center pb-1 pt-3 active:cursor-grabbing"
            onTouchStart={onGrabberStart}
            onTouchMove={onGrabberMove}
            onTouchEnd={onGrabberEnd}
            aria-hidden="true"
          >
            <span className="h-1.5 w-11 rounded-full bg-slate-300 dark:bg-white/20" />
          </div>
        )}

        {children}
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
    <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200/70 px-5 py-4 sm:px-6 dark:border-white/10">
      <div className="flex min-w-0 items-center gap-3">
        {icon}
        <div className="min-w-0">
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
        className="-mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 active:scale-95 dark:hover:bg-white/10 dark:hover:text-slate-200"
      >
        <svg viewBox="0 0 20 20" className="h-4.5 w-4.5" fill="none" aria-hidden="true">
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
    <div className="soft-scroll overscroll-contain flex-1 overflow-y-auto px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6">
      {children}
    </div>
  );
}
