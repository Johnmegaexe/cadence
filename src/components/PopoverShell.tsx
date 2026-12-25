import React, { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useIsMobileViewport } from '../hooks/useMediaQuery';
import { SHEET_ATTR, useScrollLock, useSheetDrag } from '../hooks/useDismiss';

const EDGE_GAP = 8;

/**
 * The panel half of a dropdown, always portalled to `document.body`.
 *
 * Portalling matters: task rows clip their swipe backgrounds and the table
 * scrolls horizontally, so an in-flow `absolute` panel would be cut off.
 *
 * On phones it becomes a bottom sheet — flickable, keyboard-aware and capped
 * at a comfortable share of the viewport; on larger screens it is pinned to
 * the trigger with `position: fixed`, flipping above it when there isn't room
 * below.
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

  const drag = useSheetDrag({ enabled: open && isMobile, onDismiss: onClose });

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
    const preferredTop = flipUp ? anchorRect.top - panelHeight - EDGE_GAP : below;
    // Short windows: neither side fits, so clamp instead of hanging off-screen.
    const top = Math.min(
      Math.max(EDGE_GAP, preferredTop),
      Math.max(EDGE_GAP, viewportHeight - panelHeight - EDGE_GAP),
    );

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
      <div className="overlay-root z-[97]" role="presentation">
        <div
          className="animate-fade-in absolute inset-0 touch-none bg-slate-950/40 backdrop-blur-[2px]"
          style={drag.backdropStyle}
          onClick={onClose}
          aria-hidden="true"
        />
        <div
          {...{ [SHEET_ATTR]: 'true' }}
          role="dialog"
          aria-label={title}
          style={drag.panelStyle}
          className="glass-card animate-sheet-up sheet-h-compact relative flex w-full flex-col overflow-hidden rounded-t-[28px] border border-white/70 shadow-2xl dark:border-white/10"
        >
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
          <p className="shrink-0 px-5 pb-2 pt-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {title}
          </p>
          <div className="soft-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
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
      className={`animate-float-in soft-scroll fixed z-[97] max-h-[32rem] overflow-y-auto overscroll-contain rounded-2xl border border-slate-200/80 bg-white/95 p-2 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/95 ${width}`}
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
      className={`flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[15px] font-medium transition active:scale-[0.99] sm:min-h-0 sm:py-2 sm:text-xs ${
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
