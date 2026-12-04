import Image from "next/image";
import { aboutPage } from "@/data/about";

const { hero } = aboutPage;

// The account/legal pages' dark band (14px uppercase eyebrow, 34 → 48px title), then the campus photo at the
// container width with the YouTube link under it. The photo is the page's LCP, so it loads eagerly; links to /about
// aren't prefetched (prefetchFor), or that eager image would be preloaded, unused, on every page with the footer.
export function AboutHero() {
  return (
    <section aria-labelledby="about-title" className="bg-ink text-white">
      <div className="container-page pt-28 pb-14 md:pt-[10.5rem] md:pb-20 xl:pt-[12.125rem] xl:pb-24">
        <p data-hero="1" className="text-sm tracking-[0.06em] text-white/75 uppercase">
          {hero.eyebrow}
        </p>
        <h1 id="about-title" data-hero="2" className="mt-4 text-[2.125rem] leading-[1.18] font-medium tracking-[-0.01em] whitespace-pre-line md:text-5xl">
          {hero.title}
        </h1>
        <figure data-hero="3" className="mt-10 md:mt-14">
          <div className="relative aspect-[660/371] overflow-hidden bg-white/5">
            <Image src={hero.photo.src} alt={hero.photo.alt} fill loading="eager" fetchPriority="high" sizes="(min-width: 1440px) 83.75rem, calc(100vw - 2 * var(--gutter))" className="object-cover" />
          </div>
          <figcaption className="mt-4 flex justify-end">
            <a
              href={hero.video.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 text-sm text-white/80 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {hero.video.label}
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
