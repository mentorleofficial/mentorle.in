import { MentorDirectory } from "@/components/mentors/MentorDirectory";
import { PageHero } from "@/components/ui/PageHero";
import { SESSION_TYPES, mentorDirectoryPage } from "@/data/mentors";
import { getPublicMentors } from "@/lib/mentors/queries";
import { pageMetadata } from "@/lib/seo/metadata";
import { itemListSchema, pageSchemas } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";

const page = {
  path: "/mentors",
  title: "Find a Mentor",
  description:
    "Browse vetted mentors across IT & software, startups and academics. Get real, actionable insights from professionals who have already navigated your path.",
};
export const metadata = pageMetadata(page);

// The mentor list is cached ("use cache" in getPublicMentors), so it's part of the prerendered page.
export default async function FindAMentorPage() {
  const mentors = await getPublicMentors();
  // Only offer session types that at least one mentor has published.
  const sessionTypes = SESSION_TYPES.filter((type) => mentors.some((mentor) => mentor.sessionTypes.includes(type)));
  const { hero } = mentorDirectoryPage;

  return (
    <>
      <JsonLd data={[...pageSchemas("CollectionPage", page), itemListSchema(page.title, mentors.map((mentor) => ({ name: mentor.name, path: `/mentors/${mentor.slug}` })))]} />
      <PageHero
        title={hero.title}
        subtitle={hero.subtitle}
        background={hero.background}
        primaryCta={hero.primaryCta}
        secondaryCta={hero.secondaryCta}
      />
      <section id="directory" aria-labelledby="directory-title" className="bg-surface py-16 md:py-24 lg:py-[8.125rem]">
        {/* For screen readers and search engines: keeps the heading outline h1 → h2 → card h3s (the design has no visible title here). */}
        <h2 id="directory-title" className="sr-only">
          Mentor directory
        </h2>
        <div className="container-page">
          <MentorDirectory
            mentors={mentors}
            sessionTypes={sessionTypes}
            labels={mentorDirectoryPage.filters}
            searchPlaceholder={mentorDirectoryPage.searchPlaceholder}
            emptyState={mentorDirectoryPage.emptyState}
          />
        </div>
      </section>
    </>
  );
}
