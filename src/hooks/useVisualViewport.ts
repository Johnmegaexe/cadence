import { useEffect, useSyncExternalStore } from 'react';

/**
 * Publishes the on-screen keyboard's footprint as CSS custom properties on
 * `<html>`, so layout can react to it without re-rendering React:
 *
 *   --kb-inset : px of the layout viewport currently hidden by the keyboard
 *                (0 whenever it is closed, and on desktop)
 *   --vvh      : the visual viewport height in px
 *
 * Why this is needed: on iOS the keyboard does NOT resize the layout
 * viewport, so `100dvh`, `position: fixed` and sticky footers all happily
 * render underneath it. `--kb-inset` is the number you subtract.
 *
 * On Android the viewport meta asks for `interactive-widget=resizes-content`,
 * so the layout already shrinks and `--kb-inset` stays near 0 — correct in
 * both cases.
 *
 * Everything is guarded: `window.visualViewport` does not exist in jsdom or
 * during SSR, and this module must never throw there.
 */

const KB_VAR = '--kb-inset';
const VVH_VAR = '--vvh';

/**
 * Below this the gap is browser chrome (an iOS accessory bar, a collapsing
 * URL bar), not a keyboard. Real soft keyboards are 200px+.
 */
const KEYBOARD_MIN_PX = 48;

let keyboardInset = 0;
let frame = 0;
let detach: (() => void) | null = null;

const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

function install(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};

  const viewport = window.visualViewport;
  if (!viewport || typeof viewport.addEventListener !== 'function') return () => {};

  const root = document.documentElement;

  const measure = () => {
    frame = 0;
    try {
      const height = viewport.height;
      const offsetTop = viewport.offsetTop || 0;
      // What the layout viewport believes it has, minus what is really visible.
      const covered = window.innerHeight - height - offsetTop;
      const next = covered >= KEYBOARD_MIN_PX ? Math.round(covered) : 0;

      root.style.setProperty(VVH_VAR, `${Math.round(height)}px`);

      if (next !== keyboardInset) {
        keyboardInset = next;
        root.style.setProperty(KB_VAR, `${next}px`);
        emit();
      }
    } catch {
      // A hostile/partial environment must not break the app.
    }
  };

  const schedule = () => {
    if (typeof window.requestAnimationFrame !== 'function') {
      measure();
      return;
    }
    if (frame) return;
    frame = window.requestAnimationFrame(measure);
  };

  measure();
  viewport.addEventListener('resize', schedule);
  viewport.addEventListener('scroll', schedule);
  window.addEventListener('orientationchange', schedule);

  return () => {
    if (frame && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(frame);
    }
    frame = 0;
    viewport.removeEventListener('resize', schedule);
    viewport.removeEventListener('scroll', schedule);
    window.removeEventListener('orientationchange', schedule);

    // Fall back to the :root defaults declared in src/index.css.
    root.style.removeProperty(KB_VAR);
    root.style.removeProperty(VVH_VAR);
    if (keyboardInset !== 0) {
      keyboardInset = 0;
      emit();
    }
  };
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) detach = install();

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && detach) {
      detach();
      detach = null;
    }
  };
}

const getSnapshot = () => keyboardInset;
const getServerSnapshot = () => 0;

/**
 * Mounts the visual-viewport listener for as long as the calling component is
 * alive. Call it ONCE, app-wide (App.tsx already does) — extra calls are
 * harmless, they share one ref-counted listener.
 *
 * Writes CSS variables only; never triggers a re-render.
 */
export function useVisualViewport(): void {
  useEffect(() => subscribe(() => {}), []);
}

/**
 * The same measurement as a number, for logic that genuinely needs it in JS
 * (prefer the CSS variables — they are free). Re-renders only when the
 * keyboard opens or closes.
 */
export function useKeyboardInset(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
