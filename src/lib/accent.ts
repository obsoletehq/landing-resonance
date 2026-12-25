import {useSyncExternalStore} from 'react';
import {flushSync} from 'react-dom';

export type Rgb = readonly [number, number, number];

export interface Accent {
  id: string;
  label: string;
  color: string;
  /** Text and icons on top of the accent. */
  ink: string;
}

const INK = '#10140d';

/** The accent swatches of the app's appearance settings, in their order. */
export const ACCENTS: Accent[] = [
  {id: 'mono', label: 'White', color: '#ffffff', ink: '#0a0a0a'},
  {id: 'lemon', label: 'Lemon', color: '#faff6e', ink: INK},
  {id: 'lime', label: 'Lime', color: '#9fff57', ink: INK},
  {id: 'resonance', label: 'Resonance green', color: '#dcf4ca', ink: INK},
  {id: 'blue', label: 'Blue', color: '#508bff', ink: INK},
  {id: 'pink', label: 'Pink', color: '#fbcaff', ink: INK},
  {id: 'mint', label: 'Mint', color: '#caffe9', ink: INK},
  {id: 'red', label: 'Red', color: '#ff4545', ink: INK},
  {id: 'violet', label: 'Violet', color: '#8d76ff', ink: INK},
];

const DEFAULT_ACCENT = ACCENTS.find((accent) => accent.id === 'resonance')!;
/** Matches the `--accent` transition in index.css, so canvases and CSS change together. */
const TWEEN_MS = 600;

const listeners = new Set<() => void>();
let current = DEFAULT_ACCENT;
let from: Rgb = toRgb(DEFAULT_ACCENT.color);
let changedAt = Number.NEGATIVE_INFINITY;

function toRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function setAccent(next: Accent, instant = false) {
  const now = performance.now();
  from = accentRgb(now);
  current = next;
  changedAt = instant ? Number.NEGATIVE_INFINITY : now;
  const {style} = document.documentElement;
  style.setProperty('--accent', next.color);
  style.setProperty('--ink', next.ink);
  listeners.forEach((listener) => listener());
}

/**
 * Repaints the page: the new accent floods it in a circle from `origin`. Browsers without view
 * transitions, and visitors who prefer less motion, get a fade.
 */
export function pourAccent(next: Accent, origin: Element) {
  if (next.id === current.id) return;
  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || typeof document.startViewTransition !== 'function') {
    setAccent(next);
    return;
  }

  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.dataset.pouring = '';
  const transition = document.startViewTransition(() => flushSync(() => setAccent(next, true)));
  transition.ready.then(
    () =>
      root.animate(
        {clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`]},
        {
          duration: 900,
          easing: 'cubic-bezier(0.45, 0, 0.15, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      ),
    () => {},
  );
  transition.finished.finally(() => delete root.dataset.pouring);
}

/** The accent as canvases should draw it at `now`, on its way from the previous one. */
export function accentRgb(now: number): Rgb {
  const t = Math.min(1, Math.max(0, (now - changedAt) / TWEEN_MS));
  const to = toRgb(current.color);
  if (t >= 1) return to;
  const eased = 1 - (1 - t) ** 3;
  return [0, 1, 2].map((i) => Math.round(from[i] + (to[i] - from[i]) * eased)) as unknown as Rgb;
}

export function isAccentSettled(now: number) {
  return now - changedAt >= TWEEN_MS;
}

export function onAccentChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAccent() {
  return useSyncExternalStore(
    onAccentChange,
    () => current,
    () => DEFAULT_ACCENT,
  );
}
