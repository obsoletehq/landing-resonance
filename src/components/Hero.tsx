import {useEffect, useRef, useState} from 'react';
import {AppShot} from '@/src/components/AppShot';
import {Aurora} from '@/src/components/Aurora';
import {Icon} from '@/src/components/Icon';
import {WaveOrb} from '@/src/components/WaveOrb';
import {REPO_URL, detectClientPlatform, platformLabel, type PlatformKey} from '@/src/data/resonance';
import {useHeroZoom} from '@/src/lib/heroZoom';

export function Hero() {
  const [platform, setPlatform] = useState<PlatformKey>('macos');
  const stage = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const appWindow = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const orb = useRef<HTMLDivElement>(null);
  const halo = useRef<HTMLDivElement>(null);

  useEffect(() => setPlatform(detectClientPlatform()), []);
  useHeroZoom({stage, scene, window: appWindow, page, title, foot, orb, halo});

  return (
    <section ref={stage} id="top" aria-labelledby="hero-heading" className="stage">
      <div className="stage__pin">
        <div ref={halo} aria-hidden="true" className="stage__halo">
          <Aurora />
        </div>
        <div ref={scene} className="scene">
          <div ref={appWindow} className="scene__window">
            <AppShot
              shot="home"
              alt="The Resonance app: My Wave, six mixes, recent albums, and the player bar"
              sizes="(min-width: 960px) 100vw, 180vw"
              eager
            />
          </div>

          <div ref={page} className="hero">
            <Aurora />
          </div>

          <div className="hero__copy">
            <h1 ref={title} id="hero-heading" className="hero__title">
              <span className="hero__line hero__line--lead">
                <span>This is</span>
              </span>{' '}
              <span className="hero__line hero__line--name">
                <span>Resonance</span>
              </span>
            </h1>
            <div ref={foot} className="hero__foot">
              <p className="max-w-[60ch] text-[17px] leading-[1.6] text-soft">
                A fast, native music player for YouTube Music, SoundCloud, and your own files. Light on
                memory, highly optimized, and completely free, with synced lyrics, a 10-band equalizer,
                and no middleman server.
              </p>
              <div className="flex flex-wrap gap-2.5 min-[720px]:flex-none min-[720px]:flex-nowrap">
                <a href="#download" className="btn btn--accent">
                  <Icon name="download" size={19} />
                  Download for {platformLabel(platform)}
                </a>
                <a href={REPO_URL} target="_blank" rel="noreferrer" className="btn">
                  <Icon name="github" size={19} />
                  View source
                </a>
              </div>
            </div>
          </div>

          <div ref={orb} className="hero__orb">
            <WaveOrb intro surface={scene} />
          </div>
        </div>
      </div>
    </section>
  );
}
