import type {CSSProperties, ReactNode} from 'react';
import {WaveOrb} from '@/src/components/WaveOrb';

export type ShotName = 'home' | 'playlist' | 'lyrics';

const FILES = import.meta.glob<string>('../assets/shots/*.{avif,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const file = (name: string) => FILES[`../assets/shots/${name}`];

/** The home screen comes without its accent color and orb: both are drawn live on top. */
const SHOTS: Record<ShotName, {name: string; widths: number[]}> = {
  home: {name: 'home-base', widths: [960, 1600, 2880]},
  playlist: {name: 'playlist', widths: [960, 1600, 2880]},
  lyrics: {name: 'lyrics', widths: [960, 1856]},
};

const HOME_ACCENT: CSSProperties = {maskImage: `url("${file('home-accent.avif')}")`};

interface AppShotProps {
  shot: ShotName;
  alt: string;
  sizes: string;
  className?: string;
  eager?: boolean;
  children?: ReactNode;
}

/** A window of the real app at its native resolution. */
export function AppShot({shot, alt, sizes, className = '', eager = false, children}: AppShotProps) {
  const {name, widths} = SHOTS[shot];
  return (
    <div className={`shot ${className}`}>
      <picture>
        <source
          type="image/avif"
          srcSet={widths.map((width) => `${file(`${name}-${width}.avif`)} ${width}w`).join(', ')}
          sizes={sizes}
        />
        <img
          src={file(`${name}-1600.webp`)}
          alt={alt}
          width={1440}
          height={789}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority="low"
          decoding="async"
          draggable={false}
        />
      </picture>
      {shot === 'home' && (
        <>
          <div aria-hidden="true" className="shot__accent" style={HOME_ACCENT} />
          <WaveOrb className="shot__orb" />
        </>
      )}
      {children}
    </div>
  );
}
