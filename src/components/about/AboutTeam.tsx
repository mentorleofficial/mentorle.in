import Image from "next/image";
import { aboutPage } from "@/data/about";

const { leadership } = aboutPage;

// Leadership cards on grey: white, #cbcbcb border (the cards-on-grey rule), photo on top at the mentor-card ratio.
// Tablets get one card per row with the photo beside the text, so three people never leave a half-empty row.
export function AboutTeam() {
  return (
    <section aria-labelledby="leadership-title" className="bg-surface py-16 md:py-24 lg:py-[8.125rem]">
      <div className="container-page">
        <h2 id="leadership-title" data-animate="fade-up" className="text-[1.625rem] leading-tight font-medium text-ink md:text-[2rem]">
          {leadership.title}
        </h2>
        <ul data-animate="stagger" className="mt-12 grid gap-5 md:mt-16 lg:grid-cols-3">
          {leadership.people.map((person) => (
            <li key={person.name} className="flex flex-col border border-[#cbcbcb] bg-white md:flex-row lg:flex-col">
              <div className="relative aspect-[433/377] shrink-0 overflow-hidden bg-surface md:aspect-auto md:w-[15rem] lg:aspect-[433/377] lg:w-auto">
                <Image src={person.photo.src} alt={person.photo.alt} fill sizes="(min-width: 1024px) 27rem, (min-width: 768px) 15rem, 100vw" className="object-cover object-top" />
              </div>
              <div className="p-5 md:p-7 lg:p-6">
                <h3 className="text-xl font-medium text-ink lg:text-2xl">{person.name}</h3>
                <p className="mt-1 text-sm text-ink-soft lg:text-base">{person.role}</p>
                <p className="mt-4 text-base leading-snug text-ink/85">{person.bio}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
