import Image from "next/image";
import { aboutPage } from "@/data/about";

const { visionMission } = aboutPage;

// Vision and Mission on grey: the campus photo beside both blocks from lg (stacked, photo first, below).
export function AboutVisionMission() {
  return (
    <section aria-label="Vision and mission" className="bg-surface py-16 md:py-24 lg:py-[8.125rem]">
      <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-16 xl:gap-24">
        <div data-animate="image" className="relative aspect-[660/528] overflow-hidden">
          <Image src={visionMission.photo.src} alt={visionMission.photo.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
        <div data-animate="stagger" className="space-y-10 md:space-y-12">
          {visionMission.blocks.map((block) => (
            <div key={block.title}>
              <h2 className="text-[1.625rem] leading-tight font-medium text-ink md:text-[2rem]">{block.title}</h2>
              <div className="mt-4 space-y-4">
                {block.paragraphs.map((text) => (
                  <p key={text} className="text-base leading-relaxed text-ink/85">
                    {text}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
