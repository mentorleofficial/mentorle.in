import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EventContent } from "@/components/event-detail/EventContent";
import { EventBanner, EventCover } from "@/components/event-detail/EventCover";
import { EventHero, EventHeroPlaceholder } from "@/components/event-detail/EventHero";
import { EventDetailsCard, HighlightsCard, SpeakersCard } from "@/components/event-detail/EventSidebar";
import { JsonLd } from "@/components/seo/JsonLd";
import { eventDetailCopy } from "@/data/event-details";
import { formatEventDate } from "@/lib/dates";
import { getEvent, getEventSlugs } from "@/lib/events/queries";
import { clip, pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema, eventSchema } from "@/lib/seo/schema";

// Every event in the database is prerendered; events created later get the page shell instantly on their
// first visit, then a cached copy (ISR with Cache Components).
export async function generateStaticParams() {
  return (await getEventSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const event = await getEvent((await params).slug);
  if (!event) return { title: "Event not found", robots: { index: false } };
  return pageMetadata({
    title: event.title,
    description: clip([event.subtitle ?? event.about[0], `${formatEventDate(event.startsAt)} · ${event.venue}. Hosted by ${event.host}.`].filter(Boolean).join(" ")),
    path: `/events/${event.slug}`,
    image: event.banner ? { url: event.banner.src, alt: event.banner.alt } : undefined,
    type: "article",
  });
}

// `params` is read inside Suspense so navigations stay instant (Cache Components): prerendered events render
// in full; an event that isn't prerendered yet streams in behind a hero-sized placeholder. An unknown slug
// shows the not-found page; src/proxy.ts answers those with a real 404 status before rendering starts.
export default function EventDetailPage({ params }: PageProps<"/events/[slug]">) {
  return (
    <Suspense fallback={<EventHeroPlaceholder />}>
      {params.then(({ slug }) => (
        <EventView slug={slug} />
      ))}
    </Suspense>
  );
}

async function EventView({ slug }: { slug: string }) {
  const event = await getEvent(slug);
  if (!event) notFound();

  return (
    <>
      <JsonLd data={[eventSchema(event), breadcrumbSchema([{ name: eventDetailCopy.breadcrumb.parent, path: eventDetailCopy.breadcrumb.parentHref }, { name: event.title, path: `/events/${event.slug}` }])]} />
      <EventHero event={event} />
      <section aria-label="Event information" className="bg-dots pt-10 pb-16 md:pt-16 md:pb-[5.5rem]">
        {/* Row 1: cover + details card; row 2: content + speaker/highlights. Stacks in that order below lg. */}
        <div className="container-page grid gap-y-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-10 lg:gap-y-[4.5rem] xl:grid-cols-[minmax(0,1fr)_25.875rem]">
          <div data-animate="fade-up">
            {event.banner ? <EventBanner banner={event.banner} /> : <EventCover event={event} />}
          </div>
          <EventDetailsCard event={event} />
          <EventContent event={event} />
          <div className="flex flex-col gap-7 lg:self-start">
            <SpeakersCard speakers={event.speakers} />
            <HighlightsCard highlights={event.highlights} />
          </div>
        </div>
      </section>
    </>
  );
}
