import {Wordmark} from '@/src/components/Wordmark';
import {RELEASES_URL, REPO_URL} from '@/src/data/resonance';

const AUTHORS = [
  {name: 'Bohdan Krakoviatskyi', url: 'https://github.com/BohdanKrakoviatskyi'},
  {name: 'Daniel (ifritov-dev)', url: 'https://github.com/ifritov-dev'},
  {name: 'Maxim Paradise', url: 'https://github.com/maxim-paradise'},
];

const LINKS = [
  {name: 'GitHub', url: REPO_URL},
  {name: 'Releases', url: RELEASES_URL},
  {name: 'Issues', url: `${REPO_URL}/issues`},
];

export function Footer() {
  return (
    <footer className="footer">
      <Wordmark />
      <div className="footer__row">
        <p>
          Resonance is made by{' '}
          {AUTHORS.map(({name, url}, index) => (
            <span key={url}>
              {index > 0 && (index === AUTHORS.length - 1 ? ', and ' : ', ')}
              <a href={url} target="_blank" rel="noreferrer">
                {name}
              </a>
            </span>
          ))}
          .
        </p>
        <nav aria-label="Project" className="flex gap-6">
          {LINKS.map(({name, url}) => (
            <a key={name} href={url} target="_blank" rel="noreferrer">
              {name}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
