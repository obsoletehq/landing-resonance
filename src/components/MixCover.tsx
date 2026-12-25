import {useEffect, useRef} from 'react';
import {BrandMark} from '@/src/components/BrandMark';
import {GLYPHS} from '@/src/components/glyphs';
import type {ArchitecturePillar} from '@/src/data/resonance';
import {TAU, bayer} from '@/src/lib/dither';
import {useCanvas} from '@/src/lib/ticker';

/** Dots along a side; a mix cover in the app has 35. */
const CELLS = 38;

type Scene = ArchitecturePillar['scene'];
/** Paints the picture under the dots into a unit square; `t` runs while the cover is hovered. */
type PaintScene = (ctx: CanvasRenderingContext2D, t: number) => void;

function light(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, stops: string[]) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
  stops.forEach((color, i) => glow.addColorStop(i / (stops.length - 1), color));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1, 1);
}

const SCENES: Record<Scene, PaintScene> = {
  gear(ctx, t) {
    light(ctx, 0.95, 0.02, 1.15, ['#ff9a4d', '#8a3a14', '#1c0d06']);
    ctx.save();
    ctx.translate(0.6, 0.42);
    ctx.rotate(0.2 + t * 0.5);
    const teeth = 10;
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const at = (i / teeth) * TAU;
      ctx.arc(0, 0, 0.345, at, at + 0.3);
      ctx.arc(0, 0, 0.265, at + 0.38, at + 0.56);
    }
    ctx.closePath();
    ctx.arc(0, 0, 0.125, 0, TAU, true);
    ctx.rotate(-(0.2 + t * 0.5));
    const metal = ctx.createLinearGradient(-0.25, -0.35, 0.25, 0.35);
    metal.addColorStop(0, '#fff4e4');
    metal.addColorStop(0.5, '#ffc48f');
    metal.addColorStop(1, '#e0702e');
    ctx.fillStyle = metal;
    ctx.fill();
    ctx.restore();
  },

  computer(ctx, t) {
    light(ctx, 0.9, 0.05, 1.2, ['#3ddc97', '#17605c', '#0a1a1c']);
    ctx.fillStyle = '#e9fff6';
    ctx.beginPath();
    ctx.roundRect(0.2, 0.13, 0.7, 0.47, 0.05);
    ctx.fill();
    // the stand
    ctx.fillStyle = '#9fe6cf';
    ctx.fillRect(0.48, 0.6, 0.14, 0.07);
    ctx.fillRect(0.37, 0.665, 0.36, 0.045);
    // a wave plays on the screen
    ctx.fillStyle = '#0b2b2b';
    ctx.beginPath();
    ctx.roundRect(0.25, 0.18, 0.6, 0.37, 0.025);
    ctx.fill();
    ctx.lineWidth = 0.05;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#d6ffee';
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const x = i / 40;
      const y = 0.365 + Math.sin(x * 11 - t * 5 + 0.6) * 0.115 * Math.sin(x * Math.PI);
      if (i === 0) ctx.moveTo(0.28 + x * 0.54, y);
      else ctx.lineTo(0.28 + x * 0.54, y);
    }
    ctx.stroke();
  },

  heart(ctx, t) {
    light(ctx, 0.85, 0.05, 1.2, ['#8f7bff', '#3a2f86', '#0f0e22']);
    // a double beat, then rest
    const phase = (t * 1.1) % 1;
    const beat =
      Math.exp(-(((phase - 0.12) / 0.07) ** 2)) + 0.6 * Math.exp(-(((phase - 0.34) / 0.08) ** 2));
    const size = 0.0305 * (1 + (t > 0 ? beat * 0.09 : 0));
    ctx.save();
    ctx.translate(0.575, 0.4);
    ctx.scale(size, size);
    ctx.translate(-12, -12);
    const skin = ctx.createLinearGradient(5, 4, 18, 20);
    skin.addColorStop(0, '#ffffff');
    skin.addColorStop(0.55, '#d9d1ff');
    skin.addColorStop(1, '#8a78ff');
    ctx.fillStyle = skin;
    ctx.fill(new Path2D(GLYPHS.heart.paths[0]));
    ctx.restore();
  },
};

interface MixCoverProps {
  pillar: ArchitecturePillar;
  number: number;
}

/** A mix cover of the app (`daily_mix_cover.rs`): a picture as Bayer-sized dots under a tint. */
export function MixCover({pillar, number}: MixCoverProps) {
  const hovered = useRef(false);
  const clock = useRef({time: 0, speed: 0});
  const picture = useRef<CanvasRenderingContext2D | null>(null);

  const {canvasRef, wake} = useCanvas(({ctx, width, height, dt, still}) => {
    const {current: run} = clock;
    run.speed += (Number(hovered.current && !still) - run.speed) * Math.min(1, dt * 5);
    run.time += dt * run.speed;

    if (!picture.current) {
      const canvas = document.createElement('canvas');
      canvas.width = CELLS;
      canvas.height = CELLS;
      picture.current = canvas.getContext('2d', {willReadFrequently: true})!;
      picture.current.scale(CELLS, CELLS);
    }
    SCENES[pillar.scene](picture.current, run.time);
    const {data} = picture.current.getImageData(0, 0, CELLS, CELLS);

    const cell = width / CELLS;
    ctx.fillStyle = '#0b0b0b';
    ctx.fillRect(0, 0, width, height);
    for (let y = 0; y < CELLS; y++) {
      for (let x = 0; x < CELLS; x++) {
        const at = (y * CELLS + x) * 4;
        const [r, g, b] = [data[at], data[at + 1], data[at + 2]];
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const threshold = bayer(x, y);
        if (luminance < 0.08 && luminance <= threshold * 0.25) continue;
        const boost = luminance > threshold * 0.65 ? 1 : 0.72;
        ctx.fillStyle = `rgb(${r} ${g} ${b})`;
        ctx.beginPath();
        ctx.arc((x + 0.5) * cell, (y + 0.5) * cell, (0.17 + luminance * 0.28) * boost * cell, 0, TAU);
        ctx.fill();
      }
    }
    return hovered.current || run.speed > 0.02;
  });

  const hover = (on: boolean) => () => {
    hovered.current = on;
    wake();
  };

  // nothing hovers on a phone: a cover plays while it is in full view
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || window.matchMedia('(hover: hover)').matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        hovered.current = entry.isIntersecting;
        wake();
      },
      {threshold: 0.8},
    );
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [canvasRef, wake]);

  return (
    <div
      aria-hidden="true"
      className={`cover cover--${pillar.scene}`}
      onPointerEnter={hover(true)}
      onPointerLeave={hover(false)}
    >
      <canvas ref={canvasRef} />
      <BrandMark className="cover__mark" />
      <span className="cover__label">{pillar.label}</span>
      <span className="cover__number">{number}</span>
    </div>
  );
}
