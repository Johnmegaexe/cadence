import React, { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useIsMobileViewport } from '../hooks/useMediaQuery';
import { SHEET_ATTR, useScrollLock } from '../hooks/useDismiss';

const EDGE_GAP = 8;

/**
 * The panel half of a dropdown, always portalled to `document.body`.
 *
 * Portalling matters: task rows clip their swipe backgrounds and the table
 * scrolls horizontally, so an in-flow `absolute` panel would be cut off.
 *
 * On phones it becomes a bottom sheet; on larger screens it is pinned to the
 * trigger with `position: fixed`, flipping above it when there isn't room below.
 *
 * Must be rendered inside a wrapper that owns the open state and calls
 * `useDismiss` with that wrapper's ref — pass the same ref as `anchorRef`.
 */
export function PopoverShell({
  open,
  onClose,
  anchorRef,
  title,
  align = 'right',
  width = 'w-64',
  children,
}: {
  open: boolean;
  onClose: () => void;
  anchorRef: RefObject<HTMLElement | null>;
  title: string;
  align?: 'left' | 'right';
  width?: string;
  children: React.ReactNode;
}) {
  const isMobile = useIsMobileViewport();
  const panelRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  useScrollLock(open && isMobile);

  const reposition = useCallback(() => {
    const anchor = anchorRef.current;
    const panel = panelRef.current;
    if (!anchor || !panel) return;

    const anchorRect = anchor.getBoundingClientRect();
    const { offsetWidth: panelWidth, offsetHeight: panelHeight } = panel;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = document.documentElement.clientHeight;

    const preferredLeft =
      align === 'right' ? anchorRect.right - panelWidth : anchorRect.left;
    const left = Math.min(
      Math.max(EDGE_GAP, preferredLeft),
      Math.max(EDGE_GAP, viewportWidth - panelWidth - EDGE_GAP),
    );

    const below = anchorRect.bottom + EDGE_GAP;
    const flipUp =
      below + panelHeight > viewportHeight - EDGE_GAP &&
      anchorRect.top - panelHeight - EDGE_GAP > EDGE_GAP;
    const top = flipUp ? anchorRect.top - panelHeight - EDGE_GAP : below;

    setPosition({ top, left });
  }, [anchorRef, align]);

  useLayoutEffect(() => {
    if (!open || isMobile) {
      setPosition(null);
      return;
    }
    reposition();
    window.addEventListener('resize', reposition);
    // capture: follow any scrolling ancestor, not just the window
    window.addEventListener('scroll', reposition, true);
    return () => {
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
    };
  }, [open, isMobile, reposition]);

  if (!open || typeof document === 'undefined') return null;

  if (isMobile) {
    return createPortal(
      // z-97: above ModalShell (95) so dropdowns opened inside a modal stay on
      // top, but below toasts (100).
      <div className="fixed inset-0 z-[97] flex items-end justify-center" role="presentation">
        <div
          className="animate-fade-in absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]"
          onClick={onClose}
          aria-hidden="true"
        />
        <div
          {...{ [SHEET_ATTR]: 'true' }}
          role="dialog"
          aria-label={title}
          className="glass-card animate-sheet-up soft-scroll relative max-h-[80dvh] w-full overflow-y-auto overscroll-contain rounded-t-[28px] border border-white/70 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl dark:border-white/10"
        >
          <div className="flex justify-center pb-2 pt-3" aria-hidden="true">
            <span className="h-1.5 w-11 rounded-full bg-slate-300 dark:bg-white/20" />
          </div>
          <div className="px-4 pb-1">
            <p className="px-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {title}
            </p>
            {children}
          </div>
        </div>
      </div>,
      document.body,
    );
  }

  return createPortal(
    <div
      {...{ [SHEET_ATTR]: 'true' }}
      ref={panelRef}
      role="dialog"
      aria-label={title}
      style={{
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        visibility: position ? 'visible' : 'hidden',
      }}
      className={`animate-float-in fixed z-[97] rounded-2xl border border-slate-200/80 bg-white/95 p-2 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/95 ${width}`}
    >
      {children}
    </div>,
    document.body,
  );
}

/** A single row inside a popover — sized for comfortable thumbs on mobile. */
export function PopoverItem({
  onClick,
  active = false,
  leading,
  trailing,
  children,
  tone = 'default',
}: {
  onClick: () => void;
  active?: boolean;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  children: React.ReactNode;
  tone?: 'default' | 'danger';
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active || undefined}
      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition active:scale-[0.99] sm:py-2 sm:text-xs ${
        tone === 'danger'
          ? 'text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15'
          : active
            ? 'bg-indigo-500/12 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200'
            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10'
      }`}
    >
      {leading}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {trailing}
    </button>
  );
}
