import type {Rgb} from '@/src/lib/accent';

/** The 4x4 Bayer matrix the app dithers its mix covers and the My Wave orb with. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function bayer(x: number, y: number) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}

export const TAU = Math.PI * 2;
export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const smoothstep = (low: number, high: number, value: number) => {
  const t = clamp((value - low) / (high - low));
  return t * t * (3 - 2 * t);
};

export const css = ([r, g, b]: Rgb, alpha = 1) => `rgb(${r} ${g} ${b} / ${alpha})`;

/** Dots of a few opacities, each opacity filled as one path. */
export class DotBatch {
  private readonly levels: number[][];

  constructor(private readonly count = 8) {
    this.levels = Array.from({length: count}, () => []);
  }

  add(x: number, y: number, radius: number, opacity: number) {
    const level = Math.min(this.count - 1, Math.max(0, Math.floor(opacity * this.count)));
    this.levels[level].push(x, y, radius);
  }

  /** Fills and empties the batch; `alpha` maps the middle of a level to an opacity. */
  flush(ctx: CanvasRenderingContext2D, color: Rgb, alpha: (level: number) => number) {
    this.levels.forEach((dots, index) => {
      if (dots.length === 0) return;
      ctx.fillStyle = css(color, alpha((index + 0.5) / this.count));
      ctx.beginPath();
      for (let i = 0; i < dots.length; i += 3) {
        ctx.moveTo(dots[i] + dots[i + 2], dots[i + 1]);
        ctx.arc(dots[i], dots[i + 1], dots[i + 2], 0, TAU);
      }
      ctx.fill();
      dots.length = 0;
    });
  }
}
