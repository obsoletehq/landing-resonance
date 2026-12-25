import {useMemo, useRef, type CSSProperties} from 'react';
import type {FeatureItem} from '@/src/data/resonance';
import {clamp} from '@/src/lib/dither';
import {useTicker} from '@/src/lib/ticker';

/** When each word is sung, in seconds from the top. */
function compose(items: FeatureItem[]) {
  let at = 0;
  const lines = items.map(({name}) => {
    const from = at;
    at += 0.35;
    const words = name.split(' ').map((word) => {
      const start = at;
      at += 0.18 + word.length * 0.055;
      return {word, start, end: at};
    });
    at += 1.1;
    return {words, from, to: at};
  });
  return {lines, length: at};
}

/** The features of the lyrics page, sung word by word like lyrics in the app. */
export function Karaoke({items}: {items: FeatureItem[]}) {
  const listRef = useRef<HTMLOListElement>(null);
  const clock = useRef(0);
  const {lines, length} = useMemo(() => compose(items), [items]);

  useTicker(listRef, ({dt, still}) => {
    const rows = listRef.current!.children;
    clock.current = (clock.current + dt) % length;
    const t = clock.current;
    lines.forEach((line, i) => {
      const row = rows[i] as HTMLElement;
      const active = still || (t >= line.from && t < line.to);
      row.dataset.active = String(active);
      row.querySelectorAll<HTMLElement>('.karaoke__word').forEach((word, j) => {
        const {start, end} = line.words[j];
        const sung = still ? 1 : active ? clamp((t - start) / (end - start)) : 0;
        word.style.setProperty('--sung', sung.toFixed(3));
      });
    });
    return !still;
  });

  return (
    <ol ref={listRef} className="karaoke">
      {items.map((item, i) => (
        <li key={item.name} data-active="true">
          <p className="karaoke__line">
            {lines[i].words.map(({word}, j) => (
              <span key={word + j}>
                <span className="karaoke__word" style={{'--sung': 1} as CSSProperties}>
                  {word}
                </span>{' '}
              </span>
            ))}
          </p>
          <p className="karaoke__detail">{item.detail}</p>
        </li>
      ))}
    </ol>
  );
}
