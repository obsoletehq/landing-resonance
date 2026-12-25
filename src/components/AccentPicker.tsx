import {motion} from 'motion/react';
import type {CSSProperties} from 'react';
import {ACCENTS, pourAccent, useAccent} from '@/src/lib/accent';

/** The accent row of the app's appearance settings. It recolors this page and the screenshot. */
export function AccentPicker() {
  const accent = useAccent();
  return (
    <fieldset className="accents">
      <legend className="sr-only">Accent color</legend>
      <div>
        <p className="text-[15px] font-medium">Accent color</p>
        <p className="mt-0.5 text-[13px] text-faint">
          Buttons, sliders and highlights. Try one on this page.
        </p>
      </div>
      <div className="accents__row">
        {ACCENTS.map((option) => (
          <label key={option.id} className="accents__swatch" style={{'--c': option.color} as CSSProperties}>
            <input
              type="radio"
              name="accent"
              value={option.id}
              checked={option.id === accent.id}
              onChange={(event) => pourAccent(option, event.currentTarget)}
              aria-label={option.label}
            />
            {option.id === accent.id && (
              <motion.span
                layoutId="accent-ring"
                transition={{type: 'spring', stiffness: 380, damping: 38}}
                className="accents__ring"
              />
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
