import {useEffect, useRef, type RefObject} from 'react';
import {accentRgb} from '@/src/lib/accent';
import {ORB_HEIGHT, ORB_WIDTH, advanceOrb, paintOrb, type OrbState} from '@/src/lib/orb';
import {useCanvas} from '@/src/lib/ticker';

interface WaveOrbProps {
  className?: string;
  /** 0 idle, 1 as while a wave plays. */
  energy?: number;
  /** Lights up from the middle instead of simply being there. */
  intro?: boolean;
  /** Where the pointer is followed and touches send rings from; the orb itself by default. */
  surface?: RefObject<HTMLElement | null>;
}

/** The My Wave orb. It breathes, leans to the pointer and rings when touched. */
export function WaveOrb({className = '', energy = 0.4, intro = false, surface}: WaveOrbProps) {
  const hovered = useRef(false);
  const state = useRef<OrbState>({
    phase: 0.9,
    energy,
    hover: 0,
    reveal: intro ? 0 : 1,
    pointer: {x: ORB_WIDTH / 2, y: ORB_HEIGHT / 2, strength: 0},
    pulses: [],
    rest: 0,
  });

  const {canvasRef} = useCanvas(({ctx, width, height, dt, now, still}) => {
    const orb = state.current;
    if (still) orb.reveal = 1;
    advanceOrb(orb, still ? 0 : dt, energy, hovered.current && !still);
    ctx.clearRect(0, 0, width, height);
    paintOrb(ctx, width, orb, accentRgb(now));
    return !still;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const target = surface?.current ?? canvas;
    if (!canvas || !target) return;

    const locate = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - box.left) / box.width) * ORB_WIDTH,
        y: ((event.clientY - box.top) / box.height) * ORB_HEIGHT,
      };
    };
    const move = (event: PointerEvent) => {
      const at = locate(event);
      hovered.current = at.x > 0 && at.x < ORB_WIDTH && at.y > 0 && at.y < ORB_HEIGHT;
      if (hovered.current) Object.assign(state.current.pointer, at);
    };
    const leave = () => {
      hovered.current = false;
    };
    const touch = (event: PointerEvent) => {
      state.current.rest = 0;
      state.current.pulses = [...state.current.pulses.slice(-3), {...locate(event), age: 0, strength: 1}];
    };

    target.addEventListener('pointermove', move);
    target.addEventListener('pointerleave', leave);
    target.addEventListener('pointerdown', touch);
    return () => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerleave', leave);
      target.removeEventListener('pointerdown', touch);
    };
  }, [canvasRef, surface]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`orb ${className}`} />;
}
