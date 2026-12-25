import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { usePrefersReducedMotion } from './useMediaQuery';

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

/* ---------------------------------------------------------------- *
 * Scroll lock
 * ---------------------------------------------------------------- */

/**
 * Ref-counted so nesting (a dropdown sheet opened inside a modal) applies the
 * lock once and restores the scroll position once — restoring twice would
 * fling the page to the top.
 */
let lockCount = 0;
let lockedScrollY = 0;
let savedBodyStyle: {
  overflow: string;
  position: string;
  top: string;
  left: string;
  right: string;
  width: string;
  paddingRight: string;
} | null = null;

function applyScrollLock(): void {
  if (typeof document === 'undefined') return;
  lockCount += 1;
  if (lockCount > 1) return;

  const { body } = document;
  lockedScrollY = window.scrollY || window.pageYOffset || 0;
  savedBodyStyle = {
    overflow: body.style.overflow,
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    right: body.style.right,
    width: body.style.width,
    paddingRight: body.style.paddingRight,
  };

  // `overflow: hidden` alone does not stop iOS Safari from scrolling the page
  // behind an overlay; pinning the body is the only reliable fix. The negative
  // offset keeps the page visually still while it is pinned.
  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
  body.style.overflow = 'hidden';
  body.style.position = 'fixed';
  body.style.top = `-${lockedScrollY}px`;
  body.style.left = '0';
  body.style.right = '0';
  body.style.width = '100%';
  if (scrollbarWidth > 0) {
    body.style.paddingRight = `${scrollbarWidth}px`;
  }
}

function releaseScrollLock(): void {
  if (typeof document === 'undefined') return;
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount > 0 || !savedBodyStyle) return;

  const { body } = document;
  body.style.overflow = savedBodyStyle.overflow;
  body.style.position = savedBodyStyle.position;
  body.style.top = savedBodyStyle.top;
  body.style.left = savedBodyStyle.left;
  body.style.right = savedBodyStyle.right;
  body.style.width = savedBodyStyle.width;
  body.style.paddingRight = savedBodyStyle.paddingRight;
  savedBodyStyle = null;

  // Only when there is something to restore — jsdom reports `window.scrollTo`
  // as not implemented, and a no-op call would just noise up the test log.
  if (lockedScrollY > 0) {
    window.scrollTo(0, lockedScrollY);
  }
}

/**
 * Freezes background scrolling while an overlay is open, preserving the
 * scroll position (iOS Safari otherwise jumps to the top on unlock).
 */
export function useScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;
    applyScrollLock();
    return releaseScrollLock;
  }, [locked]);
}

/* ---------------------------------------------------------------- *
 * Drag-to-dismiss
 * ---------------------------------------------------------------- */

/** Past this many px a release dismisses, regardless of speed. */
const DISMISS_DISTANCE_PX = 104;
/** …or past this speed (px per ms) after any meaningful movement. */
const DISMISS_VELOCITY = 0.5;
/** A velocity sample older than this is treated as a pause, not a flick. */
const STALE_VELOCITY_MS = 120;
const SETTLE_MS = 340;
const FLING_MS = 190;
/** Upward drag is allowed, but heavily damped and capped. */
const RUBBER_BAND_DIVISOR = 7;
const RUBBER_BAND_MAX_PX = 44;
/** Distance over which the backdrop fades to transparent while dragging. */
const BACKDROP_FADE_PX = 420;

export type SheetDrag = {
  /** Spread onto the grab handle. Pair with `touch-none select-none`. */
  handleProps: {
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
    onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void;
    onPointerUp: (event: ReactPointerEvent<HTMLElement>) => void;
    onPointerCancel: (event: ReactPointerEvent<HTMLElement>) => void;
  };
  /** Spread onto the sheet panel (`undefined` while at rest). */
  panelStyle: CSSProperties | undefined;
  /** Spread onto the backdrop so it fades as the sheet is pulled down. */
  backdropStyle: CSSProperties | undefined;
  /** True while a finger is down. */
  dragging: boolean;
};

type Phase = 'idle' | 'dragging' | 'settling' | 'closing';

/**
 * iOS-style flick-to-dismiss for a bottom sheet.
 *
 * Downward movement tracks the finger 1:1; upward movement gets a rubber-band
 * curve so the sheet feels hinged to the bottom edge. A release either settles
 * back on a spring-ish ease or flings the sheet off-screen *before* calling
 * `onDismiss`, so the sheet is never yanked away mid-gesture. Both animations
 * collapse to an instant close under `prefers-reduced-motion`.
 *
 * Pass `enabled: open && useIsMobileViewport()` — the hook resets itself
 * whenever `enabled` goes false, and produces no styles on desktop.
 */
export function useSheetDrag({
  enabled,
  onDismiss,
}: {
  enabled: boolean;
  onDismiss: () => void;
}): SheetDrag {
  const reducedMotion = usePrefersReducedMotion();
  const [offset, setOffset] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');

  const startY = useRef<number | null>(null);
  const lastY = useRef(0);
  const lastT = useRef(0);
  const velocity = useRef(0);
  const timer = useRef<number | null>(null);

  const clearTimer = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  // Reset between opens, and drop any in-flight animation on unmount.
  useEffect(() => {
    if (enabled) return;
    clearTimer();
    startY.current = null;
    velocity.current = 0;
    setOffset(0);
    setPhase('idle');
  }, [enabled]);

  useEffect(() => clearTimer, []);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (!enabled || event.button > 0) return;
      clearTimer();
      startY.current = event.clientY;
      lastY.current = event.clientY;
      lastT.current = event.timeStamp;
      velocity.current = 0;
      setPhase('dragging');
      try {
        event.currentTarget.setPointerCapture?.(event.pointerId);
      } catch {
        // Pointer capture is a nicety; the gesture still works without it.
      }
    },
    [enabled],
  );

  const onPointerMove = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (startY.current === null) return;
    const delta = event.clientY - startY.current;
    const dt = event.timeStamp - lastT.current;
    if (dt > 0) {
      velocity.current = (event.clientY - lastY.current) / dt;
      lastY.current = event.clientY;
      lastT.current = event.timeStamp;
    }
    setOffset(delta >= 0 ? delta : Math.max(-RUBBER_BAND_MAX_PX, delta / RUBBER_BAND_DIVISOR));
  }, []);

  const finish = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (startY.current === null) return;
      const travelled = event.clientY - startY.current;
      startY.current = null;
      try {
        event.currentTarget.releasePointerCapture?.(event.pointerId);
      } catch {
        // Already released (or never captured) — nothing to undo.
      }

      // A stale reading from before a pause must not count as a flick.
      const fresh = event.timeStamp - lastT.current < STALE_VELOCITY_MS;
      const flicked = fresh && velocity.current > DISMISS_VELOCITY && travelled > 24;

      if (travelled > DISMISS_DISTANCE_PX || flicked) {
        if (reducedMotion) {
          setOffset(0);
          setPhase('idle');
          onDismiss();
          return;
        }
        setPhase('closing');
        // Clear the bottom edge of any phone before the sheet unmounts.
        setOffset(Math.max(typeof window === 'undefined' ? 0 : window.innerHeight, 900));
        timer.current = window.setTimeout(() => {
          timer.current = null;
          onDismiss();
        }, FLING_MS);
        return;
      }

      setOffset(0);
      if (reducedMotion) {
        setPhase('idle');
        return;
      }
      setPhase('settling');
      // Stop painting a compositor layer once the sheet is home again.
      timer.current = window.setTimeout(() => {
        timer.current = null;
        setPhase('idle');
      }, SETTLE_MS);
    },
    [onDismiss, reducedMotion],
  );

  const handleProps = {
    onPointerDown,
    onPointerMove,
    onPointerUp: finish,
    onPointerCancel: finish,
  };

  const dragging = phase === 'dragging';

  if (!enabled || phase === 'idle') {
    return { handleProps, panelStyle: undefined, backdropStyle: undefined, dragging };
  }

  const duration = phase === 'closing' ? FLING_MS : SETTLE_MS;

  return {
    handleProps,
    panelStyle: {
      transform: `translate3d(0, ${offset}px, 0)`,
      transition: dragging ? 'none' : `transform ${duration}ms cubic-bezier(0.32, 0.72, 0, 1)`,
      willChange: 'transform',
    },
    backdropStyle: {
      opacity: Math.max(0, 1 - Math.max(0, offset) / BACKDROP_FADE_PX),
      transition: dragging ? 'none' : `opacity ${duration}ms ease-out`,
    },
    dragging,
  };
}
