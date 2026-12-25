import {Heading} from '@/src/components/Heading';
import {MixCover} from '@/src/components/MixCover';
import {Reveal} from '@/src/components/Reveal';
import {ARCHITECTURE_PILLARS} from '@/src/data/resonance';

/** The reasons, as a row of mixes. */
export function ArchitectureSection() {
  return (
    <section id="architecture" aria-labelledby="architecture-heading" className="why">
      <Reveal>
        <Heading id="architecture-heading" className="section-head__title">
          Why Resonance
        </Heading>
      </Reveal>
      <ul className="why__row">
        {ARCHITECTURE_PILLARS.map((pillar, index) => (
          <li key={pillar.title}>
            <Reveal delay={index * 0.09}>
              <MixCover pillar={pillar} number={index + 1} />
              <h3 className="mt-5 text-[18px] font-semibold">{pillar.title}</h3>
              <p className="mt-2 max-w-[44ch] text-[15px] leading-[1.6] text-faint">
                {pillar.description}
              </p>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
