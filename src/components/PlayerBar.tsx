import {useEffect, useRef, useState} from 'react';
import {Icon} from '@/src/components/Icon';
import {CHAPTERS, RELEASES_URL, REPO_URL} from '@/src/data/resonance';
import {clamp} from '@/src/lib/dither';

/** Past this many pixels into a chapter, "previous" returns to its start, as in any player. */
const RESTART_AFTER = 160;

/** The app's bottom player, playing the page: chapters for a timeline, download for play. */
export function PlayerBar({version}: {version: string}) {
  const barRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const parts = barRef.current!.querySelectorAll<HTMLElement>('.player__chapter');
    const sections = CHAPTERS.map(({id}) => document.getElementById(id)!);
    const features = document.getElementById('features')!;
    const footer = document.querySelector('footer')!;
    let request = 0;

    const update = () => {
      request = 0;
      const height = window.innerHeight;
      const middle = height / 2;
      const starts = sections.map((section) => section.getBoundingClientRect().top - middle);
      starts.push(document.documentElement.getBoundingClientRect().bottom - height);
      let playing = 0;
      parts.forEach((part, i) => {
        if (starts[i] <= 0) playing = i;
        part.style.flexGrow = String(Math.max(1, starts[i + 1] - starts[i]));
        part.style.setProperty('--played', String(clamp(-starts[i] / (starts[i + 1] - starts[i]))));
      });
      setCurrent(playing);
      // out of the way of the opening scene and of the big name at the end
      setShown(
        features.getBoundingClientRect().top < height * 0.72 &&
          footer.getBoundingClientRect().top > height - 40,
      );
    };
    const wake = () => {
      if (!request) request = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', wake, {passive: true});
    window.addEventListener('resize', wake);
    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, []);

  const chapter = CHAPTERS[current];
  const skip = (by: 1 | -1) => () => {
    const here = document.getElementById(chapter.id)!;
    const restart = by < 0 && here.getBoundingClientRect().top < -RESTART_AFTER;
    const next = CHAPTERS[clamp(current + (restart ? 0 : by), 0, CHAPTERS.length - 1)];
    document.getElementById(next.id)!.scrollIntoView();
  };

  return (
    <div ref={barRef} className="player" data-shown={shown} inert={!shown}>
      <div className="player__track">
        <span key={`tile-${chapter.id}`} className={`tile tile--${chapter.tile} player__cover`}>
          <Icon name={chapter.icon} size={22} />
        </span>
        <div key={chapter.id} className="player__text">
          <p className="player__title">{chapter.title}</p>
          <p className="player__artist">Resonance</p>
        </div>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="player__button player__like"
          aria-label="Star Resonance on GitHub"
          title="Star Resonance on GitHub"
        >
          <Icon name="heart" size={21} />
        </a>
      </div>

      <div className="player__center">
        <div className="player__controls">
          <button
            type="button"
            className="player__button"
            aria-label="Previous section"
            onClick={skip(-1)}
          >
            <Icon name="previous" size={20} />
          </button>
          <a href="#download" className="player__main" aria-label="Download" title="Download">
            <Icon name="download" size={20} />
          </a>
          <button
            type="button"
            className="player__button"
            aria-label="Next section"
            disabled={current === CHAPTERS.length - 1}
            onClick={skip(1)}
          >
            <Icon name="next" size={20} />
          </button>
        </div>
        <nav aria-label="Sections" className="player__timeline">
          {CHAPTERS.map(({id, title}, index) => (
            <a
              key={id}
              href={`#${id}`}
              className="player__chapter"
              aria-label={title}
              aria-current={index === current ? 'true' : undefined}
              title={title}
            />
          ))}
        </nav>
      </div>

      <div className="player__side">
        <a href={RELEASES_URL} target="_blank" rel="noreferrer" className="player__version">
          {version}
        </a>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="player__button"
          aria-label="GitHub"
          title="GitHub"
        >
          <Icon name="github" size={20} />
        </a>
      </div>
    </div>
  );
}
