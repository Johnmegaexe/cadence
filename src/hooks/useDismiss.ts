import { useEffect, type RefObject } from 'react';

/**
 * Marks a portalled sheet so outside-click handlers of the *owning* trigger
 * don't treat taps inside the sheet as "outside".
 */
export const SHEET_ATTR = 'data-cadence-sheet';
const SHEET_SELECTOR = `[${SHEET_ATTR}="true"]`;

/**
 * Closes a popover on outside pointer-down or Escape.
 *
 * Escape is captured so a popover inside a modal closes only the popover —
 * the modal's own Escape handler never sees the event.
 */
export function useDismiss(
  ref: RefObject<HTMLElement | null>,
  open: boolean,
  onClose: () => void,
): void {
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (ref.current?.contains(target)) return;
      if (typeof target.closest === 'function' && target.closest(SHEET_SELECTOR)) return;
      onClose();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      onClose();
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [ref, open, onClose]);
}

/**
 * Freezes background scrolling while an overlay is open, preserving the
 * scroll position (iOS Safari otherwise jumps to the top on unlock).
 */
export function useScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked || typeof document === 'undefined') return;
    const { body } = document;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
    };
  }, [locked]);
}
