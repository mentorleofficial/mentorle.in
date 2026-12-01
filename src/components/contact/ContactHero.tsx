import Image from "next/image";
import { contactPage } from "@/data/contact";

const { hero } = contactPage;
const telHref = `tel:${hero.phone.replace(/\s+/g, "")}`;
const linkClass =
  "text-base text-white underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

// The About band's type, split: copy, email and phone on the left; the campus photo on the right from lg (under the
// copy below that). The photo loads eagerly (the page's LCP); links to /contact aren't prefetched, as for /about.
export function ContactHero() {
  return (
    <section aria-labelledby="contact-title" className="bg-ink text-white">
      <div className="container-page grid items-center gap-10 pt-28 pb-14 md:pt-[10.5rem] md:pb-20 lg:grid-cols-2 lg:gap-16 xl:gap-24 xl:pt-[12.125rem] xl:pb-24">
        <div>
          <p data-hero="1" className="text-sm tracking-[0.06em] text-white/75 uppercase">
            {hero.eyebrow}
          </p>
          <h1 id="contact-title" data-hero="2" className="mt-4 text-[2.125rem] leading-[1.18] font-medium tracking-[-0.01em] whitespace-pre-line md:text-5xl">
            {hero.title}
          </h1>
          <div data-hero="3" className="mt-6 max-w-[34rem] space-y-4">
            {hero.paragraphs.map((text) => (
              <p key={text} className="text-base leading-relaxed text-white/90 md:text-lg">
                {text}
              </p>
            ))}
          </div>
          <p data-hero="4" className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            <a href={`mailto:${hero.email}`} className={linkClass}>
              {hero.email}
            </a>
            <a href={telHref} className={linkClass}>
              {hero.phone}
            </a>
          </p>
        </div>
        <div data-hero="5" className="relative aspect-[950/610] overflow-hidden bg-white/5">
          <Image src={hero.photo.src} alt={hero.photo.alt} fill loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}
