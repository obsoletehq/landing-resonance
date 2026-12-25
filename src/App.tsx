import {MotionConfig} from 'motion/react';
import {ArchitectureSection} from '@/src/components/ArchitectureSection';
import {DownloadSection} from '@/src/components/DownloadSection';
import {FeaturesSection} from '@/src/components/FeaturesSection';
import {Footer} from '@/src/components/Footer';
import {Hero} from '@/src/components/Hero';
import {PlayerBar} from '@/src/components/PlayerBar';
import {TitleBar} from '@/src/components/TitleBar';
import {useLatestRelease} from '@/src/lib/release';

export default function App() {
  const release = useLatestRelease();
  return (
    <MotionConfig reducedMotion="user">
      <TitleBar />
      <main>
        <Hero />
        <FeaturesSection />
        <ArchitectureSection />
        <DownloadSection release={release} />
      </main>
      <Footer />
      <PlayerBar version={release.version} />
    </MotionConfig>
  );
}
