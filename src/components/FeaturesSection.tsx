import {useState} from 'react';
import {AccentPicker} from '@/src/components/AccentPicker';
import {AppShot} from '@/src/components/AppShot';
import {Aurora} from '@/src/components/Aurora';
import {Heading} from '@/src/components/Heading';
import {Icon} from '@/src/components/Icon';
import {Karaoke} from '@/src/components/Karaoke';
import {Lightbox} from '@/src/components/Lightbox';
import {Reveal} from '@/src/components/Reveal';
import {FEATURE_GROUPS, type FeatureGroup, type FeatureItem} from '@/src/data/resonance';

interface FeatureProps {
  group: FeatureGroup;
  onOpen: (group: FeatureGroup) => void;
}

export function FeaturesSection() {
  const [opened, setOpened] = useState<FeatureGroup | null>(null);
  const [sources, lyrics, look] = FEATURE_GROUPS;
  return (
    <section id="features" aria-labelledby="features-heading">
      <Reveal className="section-head">
        <Heading
          id="features-heading"
          lead="Streaming, local files, audio effects, and lyrics"
          className="section-head__title"
        >
          Streaming, local files, audio effects, and lyrics in one app.
        </Heading>
        <p className="section-head__text">
          No bundled yt-dlp or ffmpeg. Audio, lyrics, and caching run locally on your machine.
        </p>
      </Reveal>

      <div className="grid gap-2">
        <SourcesPage group={sources} onOpen={setOpened} />
        <LyricsPage group={lyrics} onOpen={setOpened} />
        <LookPage group={look} onOpen={setOpened} />
      </div>

      <Lightbox group={opened} onClose={() => setOpened(null)} />
    </section>
  );
}

function SourcesPage({group, onOpen}: FeatureProps) {
  return (
    <article id={group.id} className="page feature feature--sources">
      <div className="feature__copy">
        <Intro group={group} />
        <Tracks items={group.items} />
      </div>
      <div className="feature__stage">
        <AppShot shot={group.shot} alt={group.shotAlt} sizes="1440px" className="feature__window" />
        <FullView group={group} onOpen={onOpen} />
      </div>
    </article>
  );
}

function LyricsPage({group, onOpen}: FeatureProps) {
  return (
    <article id={group.id} className="page feature feature--lyrics">
      <div className="feature__copy">
        <Intro group={group} />
        <Karaoke items={group.items} />
      </div>
      <div className="feature__stage">
        {/* the picture is 1856px wide: never wider than half of that */}
        <div className="relative">
          <AppShot
            shot={group.shot}
            alt={group.shotAlt}
            sizes="(min-width: 1080px) 58vw, 100vw"
            className="feature__window"
          />
          <FullView group={group} onOpen={onOpen} />
        </div>
      </div>
    </article>
  );
}

function LookPage({group, onOpen}: FeatureProps) {
  return (
    <article id={group.id} className="page feature feature--look">
      <Aurora />
      <div className="feature__copy">
        <div className="feature__row">
          <Intro group={group} />
          <Reveal delay={0.1}>
            <AccentPicker />
          </Reveal>
        </div>
        <Tracks items={group.items} />
      </div>
      <div className="feature__stage">
        <AppShot shot={group.shot} alt={group.shotAlt} sizes="100vw" className="feature__window" />
        <FullView group={group} onOpen={onOpen} />
      </div>
    </article>
  );
}

function Intro({group}: {group: FeatureGroup}) {
  return (
    <Reveal>
      <Heading as="h3" className="feature__title">
        {group.title}
      </Heading>
      <p className="feature__summary">{group.summary}</p>
    </Reveal>
  );
}

/** Rows like the tracks of a playlist in the app. */
function Tracks({items}: {items: FeatureItem[]}) {
  return (
    <Reveal delay={0.12} className="tracks">
      <ul>
        {items.map((item) => (
          <li key={item.name} className="track">
            <span className={`tile tile--${item.tile}`}>
              <Icon name={item.icon} size={21} />
            </span>
            <div>
              <p className="track__name">{item.name}</p>
              <p className="track__detail">{item.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

function FullView({group, onOpen}: FeatureProps) {
  return (
    <button
      type="button"
      className="btn btn--small full-view"
      aria-label={`Full view of ${group.title}`}
      onClick={() => onOpen(group)}
    >
      <Icon name="expand" size={17} />
      Full view
    </button>
  );
}
