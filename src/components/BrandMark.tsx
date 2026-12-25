import type {CSSProperties} from 'react';
import mark from '@/src/assets/repo/rs-mark.webp';

/** The RS mark, tinted with the accent as in the app's sidebar. */
export function BrandMark({className = ''}: {className?: string}) {
  return (
    <span
      aria-hidden="true"
      className={`mark ${className}`}
      style={{'--mark': `url("${mark}")`} as CSSProperties}
    />
  );
}
