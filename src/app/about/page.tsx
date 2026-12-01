import type { Metadata } from "next";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutIntro, AboutJourney, AboutWhatWeDo } from "@/components/about/AboutSections";
import { AboutTeam } from "@/components/about/AboutTeam";
import { AboutVisionMission } from "@/components/about/AboutVisionMission";
import { aboutPage } from "@/data/about";

export const metadata: Metadata = {
  title: aboutPage.meta.title,
  description: aboutPage.meta.description,
};

// Dark band with the campus photo, then dots → grey → dots → grey → dots (the site's alternating sections).
export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutIntro />
      <AboutVisionMission />
      <AboutWhatWeDo />
      <AboutTeam />
      <AboutJourney />
    </>
  );
}
