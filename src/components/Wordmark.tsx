import {useEffect, useRef} from 'react';
import {accentRgb, isAccentSettled} from '@/src/lib/accent';
import {DotBatch, clamp} from '@/src/lib/dither';
import {useCanvas} from '@/src/lib/ticker';

const FONT = '"Resonance Wave"';
const NAME = 'Resonance';
/** Ink width and bearing of the name in the wave cut, in em. */
const INK = 6.548;
const BEARING = 0.085;
const batch = new DotBatch(8);

/** The name in dots, with sound running through it. The pointer makes waves of its own. */
export function Wordmark() {
  const mask = useRef({key: '', cols: 0, rows: 0, cover: new Float32Array(0)});
  const time = useRef(0);
  const pointer = useRef({x: 0, y: 0, strength: 0, on: false});

  const {canvasRef, wake} = useCanvas(({ctx, width, height, dt, now, still}) => {
    const cell = clamp(width / 168, 3.4, 11);
    const cols = Math.floor(width / cell);
    const rows = Math.floor(height / cell);
    const key = `${cols}x${rows}:${document.fonts.check(`40px ${FONT}`)}`;
    if (mask.current.key !== key) mask.current = {key, cols, rows, cover: trace(cols, rows)};
    const {cover} = mask.current;

    if (!still) time.current += dt;
    const t = time.current;
    const touch = pointer.current;
    touch.strength += (Number(touch.on) - touch.strength) * Math.min(1, dt * 5);

    ctx.clearRect(0, 0, width, height);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const ink = cover[row * cols + col];
        if (ink < 0.3) continue;
        const u = col / cols;
        const v = row / cols;
        let wave =
          0.5 +
          0.3 * Math.sin(u * 17 - t * 1.9 + Math.sin(v * 26 + t * 0.7) * 0.9) +
          0.2 * Math.sin(u * 7 + t * 0.8 + v * 12);
        if (touch.strength > 0.01) {
          const distance = Math.hypot(col * cell - touch.x, row * cell - touch.y);
          const near = Math.exp(-((distance / 190) ** 2)) * touch.strength;
          wave += near * (0.4 + 0.45 * Math.sin(distance * 0.075 - t * 8));
        }
        const intensity = clamp(0.16 + wave * 0.84) * clamp((ink - 0.2) * 1.6);
        batch.add(
          (col + 0.5) * cell,
          (row + 0.5) * cell,
          cell * (0.13 + 0.31 * intensity),
          Math.min(0.999, intensity),
        );
      }
    }
    batch.flush(ctx, accentRgb(now), (level) => 0.3 + level * 0.7);
    return !still || !isAccentSettled(now);
  });

  useEffect(() => {
    document.fonts.load(`40px ${FONT}`, NAME).then(wake, () => {});
  }, [wake]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="wordmark"
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        Object.assign(pointer.current, {
          x: event.clientX - box.left,
          y: event.clientY - box.top,
          on: true,
        });
      }}
      onPointerLeave={() => {
        pointer.current.on = false;
      }}
    />
  );
}

/** How much of each cell the letters cover. */
function trace(cols: number, rows: number) {
  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext('2d', {willReadFrequently: true})!;
  const size = cols / INK;
  ctx.font = `${size}px ${FONT}, system-ui`;
  ctx.fillText(NAME, -BEARING * size, rows - 1);
  const {data} = ctx.getImageData(0, 0, cols, rows);
  return Float32Array.from({length: cols * rows}, (_, i) => data[i * 4 + 3] / 255);
}
