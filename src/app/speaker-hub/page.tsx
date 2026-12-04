import { SpeakerRoster } from "@/components/speakers/SpeakerRoster";
import { PageHero } from "@/components/ui/PageHero";
import { speakerHubPage } from "@/data/speakers";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageSchemas } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";

const page = {
  path: "/speaker-hub",
  title: "Speaker Hub",
  description:
    "Book top founders and industry leaders for your conference, university summit or corporate retreat through Mentorle's Speaker Hub.",
};
export const metadata = pageMetadata(page);

export default function SpeakerHubPage() {
  const { hero } = speakerHubPage;

  return (
    <>
      <JsonLd data={pageSchemas("WebPage", page)} />
      <PageHero
        title={hero.title}
        subtitle={hero.subtitle}
        background={hero.background}
        primaryCta={hero.primaryCta}
        secondaryCta={hero.secondaryCta}
        subtitleSize="base"
        contentOffset="md:pt-[3.75rem]"
      />
      <SpeakerRoster />
    </>
  );
}
