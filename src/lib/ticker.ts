import {useCallback, useEffect, useRef, type RefObject} from 'react';
import {onAccentChange} from '@/src/lib/accent';

export interface Tick {
  /** Seconds since the previous frame, 0 on the first one after a pause. */
  dt: number;
  now: number;
  /** The visitor asked for reduced motion: draw one good frame and stop. */
  still: boolean;
}

/**
 * Calls `tick` once per frame while `ref` is near the viewport and the page is visible.
 * A tick returns whether it wants another frame; the returned `wake` starts it again.
 */
export function useTicker(ref: RefObject<Element | null>, tick: (frame: Tick) => boolean) {
  const tickRef = useRef(tick);
  tickRef.current = tick;
  const wakeRef = useRef(() => {});

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let request = 0;
    let last = 0;
    let visible = false;

    const run = (now: number) => {
      request = 0;
      if (!visible || document.hidden) {
        last = 0;
        return;
      }
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      if (tickRef.current({dt, now, still: reduced.matches})) {
        request = requestAnimationFrame(run);
      } else {
        last = 0;
      }
    };
    const wake = () => {
      if (!request) request = requestAnimationFrame(run);
    };
    wakeRef.current = wake;

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        if (visible) wake();
      },
      {rootMargin: '120px 0px'},
    );
    observer.observe(element);
    document.addEventListener('visibilitychange', wake);
    reduced.addEventListener('change', wake);
    const offAccent = onAccentChange(wake);

    return () => {
      cancelAnimationFrame(request);
      observer.disconnect();
      document.removeEventListener('visibilitychange', wake);
      reduced.removeEventListener('change', wake);
      offAccent();
    };
  }, [ref]);

  return useCallback(() => wakeRef.current(), []);
}

export interface Paint extends Tick {
  ctx: CanvasRenderingContext2D;
  /** Size of the canvas in CSS pixels. */
  width: number;
  height: number;
}

/** A crisp canvas that follows its box and paints only while it can be seen. */
export function useCanvas(paint: (frame: Paint) => boolean) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useRef({width: 0, height: 0});

  const wake = useTicker(canvasRef, (frame) => {
    const ctx = canvasRef.current?.getContext('2d');
    const {width, height} = size.current;
    if (!ctx || width === 0 || height === 0) return false;
    return paint({...frame, ctx, width, height});
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const fit = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (size.current.width === width && size.current.height === height) return;
      size.current = {width, height};
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.getContext('2d')?.setTransform(ratio, 0, 0, ratio, 0, 0);
      wake();
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [wake]);

  return {canvasRef, wake};
}
