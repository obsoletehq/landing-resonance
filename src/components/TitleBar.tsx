import {BrandMark} from '@/src/components/BrandMark';
import {Icon} from '@/src/components/Icon';
import {REPO_URL} from '@/src/data/resonance';

export function TitleBar() {
  return (
    <header className="titlebar">
      <a href="#top" className="titlebar__brand">
        <BrandMark className="h-[22px]" />
        <span>Resonance</span>
      </a>
      <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
        <a href="#features" className="titlebar__link">
          Features
        </a>
        <a href="#architecture" className="titlebar__link">
          Why Resonance
        </a>
        <a href={REPO_URL} target="_blank" rel="noreferrer" className="titlebar__link">
          GitHub
        </a>
      </nav>
      <a href="#download" className="btn btn--accent btn--small col-start-3 justify-self-end">
        <Icon name="download" size={17} />
        Download
      </a>
    </header>
  );
}
