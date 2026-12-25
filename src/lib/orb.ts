import type {Rgb} from '@/src/lib/accent';
import {DotBatch, bayer, clamp} from '@/src/lib/dither';

/**
 * A port of the app's `wave_glyph.rs`: the dithered dot orb of My Wave that breathes.
 * It is computed on the app's own 390x211 grid and scaled, so at any size it is the same orb.
 */
export const ORB_WIDTH = 390;
export const ORB_HEIGHT = 211;

const CELL = 5;
const COLS = Math.floor(ORB_WIDTH / CELL);
const ROWS = Math.floor(ORB_HEIGHT / CELL);
const CX = ORB_WIDTH * 0.52;
const CY = ORB_HEIGHT * 0.5;
const RX = ORB_WIDTH * 0.44;
const RY = ORB_HEIGHT * 0.43;
const RIPPLE = Math.min(RX, RY);

/** A ring that runs out from where the orb was touched. */
export interface Pulse {
  x: number;
  y: number;
  age: number;
  strength: number;
}

export interface OrbState {
  phase: number;
  /** 0 idle, 1 as while a wave plays. */
  energy: number;
  hover: number;
  /** 0 dark, 1 fully lit; the orb lights up from its middle. */
  reveal: number;
  pointer: {x: number; y: number; strength: number};
  pulses: Pulse[];
  /** Seconds since the last ring of its own. */
  rest: number;
}

/** Seconds between the rings the orb sends by itself. */
const HEARTBEAT = 5.5;

const batch = new DotBatch(8);

export function advanceOrb(orb: OrbState, dt: number, energy: number, hovered: boolean) {
  orb.energy += (energy - orb.energy) * Math.min(dt * 5, 1);
  orb.hover += (Number(hovered) - orb.hover) * Math.min(dt * 8, 1);
  orb.pointer.strength += (Number(hovered) - orb.pointer.strength) * Math.min(dt * 6, 1);
  orb.phase += dt * (0.75 + orb.energy * 1.15 + orb.hover * 0.35);
  orb.reveal = Math.min(1, orb.reveal + dt / 1.5);
  orb.rest += dt;
  if (orb.rest > HEARTBEAT) {
    orb.rest = 0;
    orb.pulses.push({x: CX, y: CY, age: 0.12, strength: 0.55});
  }
  for (const pulse of orb.pulses) pulse.age += dt;
  orb.pulses = orb.pulses.filter((pulse) => pulse.age < 1.9);
}

export function paintOrb(ctx: CanvasRenderingContext2D, width: number, orb: OrbState, color: Rgb) {
  const {phase, energy, hover, pointer, pulses} = orb;
  const scale = width / ORB_WIDTH;
  const radiusScale = 1 + hover * 0.05 + energy * 0.03;
  const wobble = 0.075 + energy * 0.045 + hover * 0.02;
  const offsetX = (ORB_WIDTH - COLS * CELL) / 2 + CELL / 2;
  const offsetY = (ORB_HEIGHT - ROWS * CELL) / 2 + CELL / 2;
  const lit = orb.reveal * 1.45;
  const touched = pulses.length > 0;

  for (let gy = 0; gy < ROWS; gy++) {
    const y = offsetY + gy * CELL;
    const dy = y - CY;
    const ny = dy / (RY * radiusScale);
    for (let gx = 0; gx < COLS; gx++) {
      const x = offsetX + gx * CELL;
      const dx = x - CX;
      const nx = dx / (RX * radiusScale);
      const distance = Math.hypot(nx, ny);
      let intensity = 0;

      if (distance <= 1.12) {
        const angle = Math.atan2(ny, nx);
        const contour =
          1 +
          wobble * Math.sin(2 * angle + phase * 0.9) +
          wobble * 0.6 * Math.cos(3 * angle - phase * 1.15);
        const normal = distance / contour;
        if (normal <= 1.05) {
          // the ripple is measured in pixels so the rings do not stretch
          const iso = Math.hypot(dx, dy) / RIPPLE;
          const ripple =
            0.5 +
            0.5 * Math.sin(iso * 6.2 - phase * 2.1 + Math.sin(angle * 2 - phase * 0.8) * 0.9);
          const edge = Math.max(0, 1 - normal ** 2.2);
          const ring = Math.exp(-(((normal - 0.66) / 0.22) ** 2));
          intensity = Math.min(1, edge * (0.48 + 0.52 * ripple) + ring * (0.28 + 0.18 * energy));
          if (pointer.strength > 0.01) {
            const near = ((x - pointer.x) ** 2 + (y - pointer.y) ** 2) / 1500;
            intensity += 0.5 * pointer.strength * Math.exp(-near);
          }
          if (orb.reveal < 1) {
            const front = (normal - lit) / 0.13;
            intensity = intensity * clamp(-front * 0.5) + 0.8 * Math.exp(-front * front);
          }
        }
      }
      if (touched) {
        for (const pulse of pulses) {
          const front = (Math.hypot(x - pulse.x, y - pulse.y) - pulse.age * 210) / 13;
          if (front > -3 && front < 3) {
            intensity += pulse.strength * Math.exp(-front * front - pulse.age * 1.7);
          }
        }
      }

      intensity = Math.min(1, intensity);
      if (intensity <= bayer(gx, gy) * 0.82) continue;
      batch.add(x * scale, y * scale, (0.75 + intensity * 1.25) * scale, intensity);
    }
  }
  batch.flush(ctx, color, (level) => 0.32 + level * 0.68);
}
