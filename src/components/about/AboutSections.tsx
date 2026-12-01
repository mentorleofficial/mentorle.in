import { ButtonLink } from "@/components/ui/ButtonLink";
import { Paragraphs, SplitRow } from "@/components/ui/SplitRow";
import { aboutPage } from "@/data/about";

const { intro, whatWeDo, tracks, ecosystem, journey } = aboutPage;
const section = "py-16 md:py-24 lg:py-[8.125rem]";
// A hairline between two rows of the same section.
const between = "mt-16 border-t border-line pt-16 md:mt-24 md:pt-24";

export function AboutIntro() {
  return (
    <section aria-labelledby="about-intro-title" className={`bg-dots ${section}`}>
      <div className="container-page">
        <SplitRow id="about-intro-title" title={intro.title}>
          <Paragraphs lead={intro.lead} items={intro.paragraphs} />
        </SplitRow>
      </div>
    </section>
  );
}

// What We Do (hairline list) and the two learning tracks, on dots.
export function AboutWhatWeDo() {
  return (
    <section aria-label="What we do" className={`bg-dots ${section}`}>
      <div className="container-page">
        <SplitRow id="what-we-do-title" title={whatWeDo.title} stickyTitle>
          {/* Read one point at a time while the title stays put (lg+); see "steps" in ScrollAnimations. */}
          <ul data-animate="steps" className="divide-y divide-line">
            {whatWeDo.items.map((item) => (
              <li key={item.title} className="py-6 first:pt-0 last:pb-0 lg:py-10">
                <h3 className="text-lg font-medium text-ink md:text-xl">{item.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-ink/85">{item.description}</p>
              </li>
            ))}
          </ul>
        </SplitRow>

        <SplitRow id="tracks-title" title={tracks.title} className={between}>
          <div className="grid gap-10 sm:grid-cols-2 sm:gap-8 xl:gap-12">
            {tracks.items.map((track) => (
              <div key={track.title}>
                <h3 className="text-xl leading-snug font-medium text-ink md:text-2xl">{track.title}</h3>
                <p className="mt-3 text-base leading-relaxed text-ink/85">{track.description}</p>
                <p className="mt-5 text-sm text-ink-soft">{track.focusLabel}</p>
                <ul className="mt-3 space-y-2.5">
                  {track.focus.map((point) => (
                    <li key={point} className="flex gap-3 text-base leading-snug text-ink/85">
                      <span className="mt-2.5 size-1 shrink-0 bg-ink-soft" aria-hidden />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </SplitRow>
      </div>
    </section>
  );
}

// The extended ecosystem, then the closing call to action, on dots.
export function AboutJourney() {
  return (
    <section aria-label="Join Mentorle" className={`bg-dots ${section}`}>
      <div className="container-page">
        <SplitRow id="ecosystem-title" title={ecosystem.title}>
          <Paragraphs items={ecosystem.paragraphs} />
        </SplitRow>
        <SplitRow id="journey-title" title={journey.title} className={between}>
          <Paragraphs items={journey.paragraphs} />
          <div className="mt-8 flex flex-wrap gap-2">
            <ButtonLink href={journey.primaryCta.href} variant="brand">
              {journey.primaryCta.label}
            </ButtonLink>
            <ButtonLink href={journey.secondaryCta.href} variant="outline">
              {journey.secondaryCta.label}
            </ButtonLink>
          </div>
        </SplitRow>
      </div>
    </section>
  );
}
