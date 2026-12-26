import {motion} from 'motion/react';
import {useEffect, useRef, useState, type KeyboardEvent} from 'react';
import {Heading} from '@/src/components/Heading';
import {Icon} from '@/src/components/Icon';
import {Reveal} from '@/src/components/Reveal';
import {
  PLATFORMS,
  RELEASES_URL,
  REPO_URL,
  detectClientPlatform,
  platformLabel,
  type PlatformKey,
  type ReleaseData,
} from '@/src/data/resonance';

const BUILD_COMMAND =
  'git clone https://github.com/obsoletehq/resonance.git && cd resonance && cargo build --release';

/** Downloads as a settings window of the app: platforms on the left, their installers in rows. */
export function DownloadSection({release}: {release: ReleaseData}) {
  const [platform, setPlatform] = useState<PlatformKey>('macos');
  const [detected, setDetected] = useState<PlatformKey>('macos');
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const client = detectClientPlatform();
    setDetected(client);
    setPlatform(client);
  }, []);

  const step = (event: KeyboardEvent) => {
    const by = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1}[event.key];
    if (!by) return;
    event.preventDefault();
    const index = PLATFORMS.findIndex(({key}) => key === platform);
    const next = (index + by + PLATFORMS.length) % PLATFORMS.length;
    setPlatform(PLATFORMS[next].key);
    tabsRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next].focus();
  };

  return (
    <section id="download" aria-labelledby="download-heading" className="download">
      <Reveal className="download__head">
        <Heading id="download-heading" className="section-head__title">
          {`Download for ${platformLabel(platform)}`}
        </Heading>
        <p className="section-head__text">
          GitHub Actions builds installers from the public repository.
        </p>
      </Reveal>

      <Reveal className="settings" delay={0.08}>
        <div className="settings__nav">
          <p className="settings__group">Platform</p>
          <div
            ref={tabsRef}
            role="tablist"
            aria-label="Platform"
            aria-orientation="vertical"
            className="settings__tabs"
            onKeyDown={step}
          >
            {PLATFORMS.map(({key, label, icon}) => (
              <button
                key={key}
                type="button"
                role="tab"
                id={`tab-${key}`}
                aria-selected={platform === key}
                aria-controls="installers"
                tabIndex={platform === key ? 0 : -1}
                className="settings__item"
                onClick={() => setPlatform(key)}
              >
                {platform === key && (
                  <motion.span
                    layoutId="settings-pill"
                    transition={{type: 'spring', stiffness: 450, damping: 34}}
                    className="settings__pill"
                  />
                )}
                <Icon name={icon} size={18} />
                {label}
              </button>
            ))}
          </div>
          <p className="settings__group settings__more">More</p>
          <div className="settings__more">
            <a href={RELEASES_URL} target="_blank" rel="noreferrer" className="settings__item">
              <Icon name="time" size={18} />
              All releases
            </a>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="settings__item">
              <Icon name="github" size={18} />
              Source code
            </a>
          </div>
        </div>

        <div
          id="installers"
          role="tabpanel"
          aria-labelledby={`tab-${platform}`}
          className="settings__card"
        >
          <div className="settings__title">
            <div>
              <h3 className="text-[19px] font-semibold">{platformLabel(platform)}</h3>
              <p className="mt-1 text-[14px] text-faint">
                {platform === detected
                  ? 'Detected on this device.'
                  : `This device looks like ${platformLabel(detected)}.`}
              </p>
            </div>
            <p className="text-right text-[14px] leading-[1.5]">
              <span className="font-medium">{release.version}</span>
              <br />
              <span className="text-faint">{release.publishedDate}</span>
            </p>
          </div>

          <ul key={platform} className="settings__rows">
              {release.platforms[platform].length === 0 ? (
                <li className="settings__row">
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium">No installer in this release</p>
                    <p className="mt-1 text-[13px] text-faint">
                      Check all releases or build from source.
                    </p>
                  </div>
                </li>
              ) : (
                release.platforms[platform].map((asset) => (
                  <li key={asset.filename} className="settings__row">
                    <div className="min-w-0">
                      <p className="text-[15px] font-medium">{asset.label}</p>
                      <p className="mt-1 truncate font-mono text-[12.5px] text-faint">
                        {asset.filename}
                      </p>
                    </div>
                    <a
                      href={asset.url}
                      className={`btn btn--small ${asset.primary ? 'btn--accent' : ''}`}
                    >
                      <Icon name="download" size={17} />
                      Download {asset.format}
                    </a>
                  </li>
                ))
              )}
          </ul>

          <BuildFromSource />
        </div>
      </Reveal>
    </section>
  );
}

function BuildFromSource() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = () =>
    navigator.clipboard.writeText(BUILD_COMMAND).then(
      () => setCopied(true),
      () => setCopied(false),
    );

  return (
    <div className="settings__rows">
      <div className="settings__row">
        <div>
          <p className="text-[15px] font-medium">Build from source</p>
          <p className="mt-1 text-[13px] text-faint">
            Requires Rust, CMake, and a C/C++ toolchain.
          </p>
        </div>
        <button type="button" className="btn btn--small" onClick={copy}>
          <Icon name={copied ? 'check' : 'copy'} size={16} className={copied ? 'text-accent' : ''} />
          <span aria-live="polite">{copied ? 'Copied' : 'Copy command'}</span>
        </button>
      </div>
      <pre className="settings__code" tabIndex={0}>
        <code>{BUILD_COMMAND}</code>
      </pre>
    </div>
  );
}
