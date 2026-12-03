import { AboutHero } from "@/components/about/AboutHero";
import { AboutIntro, AboutJourney, AboutWhatWeDo } from "@/components/about/AboutSections";
import { AboutTeam } from "@/components/about/AboutTeam";
import { AboutVisionMission } from "@/components/about/AboutVisionMission";
import { aboutPage } from "@/data/about";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageSchemas } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";

const page = {
  path: "/about",
  title: aboutPage.meta.title,
  description: aboutPage.meta.description,
};
export const metadata = pageMetadata(page);

// Dark band with the campus photo, then dots → grey → dots → grey → dots (the site's alternating sections).
export default function AboutPage() {
  return (
    <>
      <JsonLd data={pageSchemas("AboutPage", page)} />
      <AboutHero />
      <AboutIntro />
      <AboutVisionMission />
      <AboutWhatWeDo />
      <AboutTeam />
      <AboutJourney />
    </>
  );
}
