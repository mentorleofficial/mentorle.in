import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MentorBanner } from "@/components/home/MentorBanner";
import { MentorBooks } from "@/components/mentor-details/MentorBooks";
import { MentorOfferingsLive } from "@/components/mentor-details/MentorOfferingsLive";
import { MentorAbout, MentorExpertise, MentorExperience, MentorHero } from "@/components/mentor-details/MentorProfileSections";
import { JsonLd } from "@/components/seo/JsonLd";
import { mentorDetailCopy } from "@/data/mentor-details";
import { getMentorProfile, getMentorSlugs } from "@/lib/mentors/queries";
import { clip, fitTitle, pageMetadata, sentence } from "@/lib/seo/metadata";
import { breadcrumbSchema, mentorSchema } from "@/lib/seo/schema";

// Every active mentor is prerendered at build time. Mentors who go live later get the page shell instantly on
// their first visit, then a cached copy (ISR with Cache Components).
export async function generateStaticParams() {
  return (await getMentorSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/mentors/[slug]">): Promise<Metadata> {
  const mentor = await getMentorProfile((await params).slug);
  if (!mentor) return { title: "Mentor not found", robots: { index: false } };
  const role = [mentor.currentRole, mentor.currentOrganization].filter(Boolean).join(" at ");
  return pageMetadata({
    title: fitTitle(role && `${mentor.fullName}, ${role}`, mentor.currentRole && `${mentor.fullName}, ${mentor.currentRole}`, `${mentor.fullName}, Mentor`, mentor.fullName),
    description: clip([mentorDetailCopy.metaLead(mentor.fullName), (mentor.headline || role) && sentence(mentor.headline || role), mentor.expertise.length ? `Expertise: ${mentor.expertise.slice(0, 5).join(", ")}.` : ""].filter(Boolean).join(" ")),
    path: `/mentors/${mentor.slug}`,
    image: mentor.avatarUrl ? { url: mentor.avatarUrl, alt: mentorDetailCopy.photoAlt(mentor.fullName) } : undefined,
    compactImage: true,
    type: "profile",
  });
}

// `params` is read inside Suspense so navigations stay instant (same pattern as /events/[slug]).
export default function MentorProfilePage({ params }: PageProps<"/mentors/[slug]">) {
  return (
    <Suspense fallback={<div className="h-[40rem] bg-white" aria-hidden />}>
      {params.then(({ slug }) => (
        <MentorView slug={slug} />
      ))}
    </Suspense>
  );
}

async function MentorView({ slug }: { slug: string }) {
  const mentor = await getMentorProfile(slug);
  if (!mentor) notFound();
  const { banner } = mentorDetailCopy;
  return (
    <>
      <JsonLd data={[mentorSchema(mentor), breadcrumbSchema([{ name: mentorDetailCopy.breadcrumbParent, path: "/mentors" }, { name: mentor.fullName, path: `/mentors/${mentor.slug}` }])]} />
      <MentorHero mentor={mentor} />
      <MentorAbout mentor={mentor} />
      <MentorOfferingsLive mentor={mentor} />
      <MentorBooks mentor={mentor} />
      <MentorExpertise mentor={mentor} />
      <MentorExperience mentor={mentor} />
      <MentorBanner title={banner.title} primaryCta={banner.primaryCta} secondaryCta={banner.secondaryCta} />
    </>
  );
}
