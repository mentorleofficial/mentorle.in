import type { Book } from "@/data/books";
import { priceOf } from "@/data/books";
import type { EventDetail } from "@/data/event-details";
import type { MentorProfile } from "@/data/mentor-details";
import type { PricingPlan } from "@/data/pricing";
import { SITE_NAME, breadcrumbHome, seo } from "@/data/seo";
import { SITE_URL, YOUTUBE_URL, company, socialLinks } from "@/data/site";

// schema.org objects for <JsonLd>. Only facts the page itself shows (Google's structured data rules): nothing here is
// invented, and anything missing in the data is left out rather than filled in.

const url = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;
const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;
const org = { "@id": ORG_ID };
// Profile links are typed in by mentors, sometimes without the scheme ("www.example.com").
const link = (value: string | null) => (value ? (/^https?:\/\//i.test(value) ? value : `https://${value.replace(/^\/+/, "")}`) : null);
const compact = <T extends Record<string, unknown>>(object: T) =>
  Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined && value !== null && value !== "" && !(Array.isArray(value) && !value.length)));

// Every page (root layout): who runs the site, and the site itself.
export function siteSchema() {
  return [
    compact({
      "@type": "Organization",
      "@id": ORG_ID,
      name: SITE_NAME,
      legalName: company.legalName,
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: url(seo.logo.url), width: seo.logo.width, height: seo.logo.height },
      description: seo.organization,
      email: company.support,
      telephone: company.phone,
      address: {
        "@type": "PostalAddress",
        streetAddress: company.postalAddress.street,
        addressLocality: company.postalAddress.city,
        addressRegion: company.postalAddress.region,
        postalCode: company.postalAddress.postalCode,
        addressCountry: company.postalAddress.country,
      },
      contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: company.support, telephone: company.phone, areaServed: "IN" },
      sameAs: [...socialLinks.map((profile) => profile.href), YOUTUBE_URL],
    }),
    { "@type": "WebSite", "@id": SITE_ID, url: SITE_URL, name: SITE_NAME, inLanguage: seo.language, publisher: org },
  ];
}

// "Home › Events & Summits › <event>". The last item is the page itself.
export function breadcrumbSchema(trail: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: breadcrumbHome, path: "/" }, ...trail].map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: url(item.path) })),
  };
}

// A typed page (AboutPage, ContactPage, CollectionPage…) that belongs to the site.
export function webPageSchema(type: string, { name, description, path }: { name: string; description?: string; path: string }) {
  return compact({ "@type": type, "@id": `${url(path)}#webpage`, url: url(path), name, description, isPartOf: { "@id": SITE_ID }, about: type === "AboutPage" || type === "ContactPage" ? org : undefined, inLanguage: seo.language });
}

export function faqSchema(items: { question: string; answer: string }[]) {
  return { "@type": "FAQPage", mainEntity: items.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) };
}

// Listing pages: the items in their order on the page.
export function itemListSchema(name: string, items: { name: string; path: string }[]) {
  return { "@type": "ItemList", name, numberOfItems: items.length, itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, url: url(item.path) })) };
}

export function mentorSchema(mentor: MentorProfile) {
  const path = `/mentors/${mentor.slug}`;
  const person = compact({
    "@type": "Person",
    "@id": `${url(path)}#person`,
    name: mentor.fullName,
    url: url(path),
    image: mentor.avatarUrl,
    jobTitle: mentor.currentRole,
    worksFor: mentor.currentOrganization ? { "@type": "Organization", name: mentor.currentOrganization } : undefined,
    description: mentor.headline ?? undefined,
    knowsAbout: mentor.expertise,
    sameAs: [link(mentor.linkedinUrl), link(mentor.portfolioUrl)].filter(Boolean),
  });
  return { "@type": "ProfilePage", "@id": `${url(path)}#webpage`, url: url(path), name: mentor.fullName, isPartOf: { "@id": SITE_ID }, mainEntity: person };
}

const EVENT_STATUS: Record<EventDetail["status"], string> = {
  upcoming: "https://schema.org/EventScheduled",
  live: "https://schema.org/EventScheduled",
  completed: "https://schema.org/EventScheduled",
  cancelled: "https://schema.org/EventCancelled",
};

export function eventSchema(event: EventDetail) {
  const path = `/events/${event.slug}`;
  const online = /^online$/i.test(event.venue.trim());
  const registration = event.registration;
  return compact({
    "@type": "Event",
    "@id": `${url(path)}#event`,
    name: event.title,
    description: [event.subtitle, ...event.about].filter(Boolean).join(" ").slice(0, 500) || undefined,
    url: url(path),
    image: event.banner?.src,
    startDate: event.startsAt,
    endDate: event.endsAt,
    eventStatus: EVENT_STATUS[event.status],
    eventAttendanceMode: online ? "https://schema.org/OnlineEventAttendanceMode" : "https://schema.org/OfflineEventAttendanceMode",
    location: online
      ? { "@type": "VirtualLocation", url: url(path) }
      : { "@type": "Place", name: event.venue, address: { "@type": "PostalAddress", streetAddress: event.venue, addressCountry: "IN" } },
    organizer: event.host === SITE_NAME ? org : { "@type": "Organization", name: event.host },
    performer: event.speakers.map((speaker) => ({ "@type": "Person", name: speaker.name })),
    // A multi-day event lists each day as a sub-event.
    subEvent:
      event.days.length > 1
        ? event.days.map((day, index) => ({
            "@type": "Event",
            name: `${event.title}: Day ${index + 1}${day.title ? ` (${day.title})` : ""}`,
            startDate: day.startsAt,
            endDate: day.endsAt,
            eventAttendanceMode: online ? "https://schema.org/OnlineEventAttendanceMode" : "https://schema.org/OfflineEventAttendanceMode",
            location: online ? { "@type": "VirtualLocation", url: url(path) } : { "@type": "Place", name: event.venue },
          }))
        : undefined,
    offers: registration
      ? {
          "@type": "Offer",
          url: url(path),
          price: registration.price,
          priceCurrency: "INR",
          availability: event.closedReason === "full" ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
          validThrough: event.registrationDeadline,
        }
      : undefined,
  });
}

const BOOK_FORMAT = { ebook: "https://schema.org/EBook", paperback: "https://schema.org/Paperback" } as const;

// A book is both a Book (author, formats) and a Product (prices), as on its page. Prices are the ones shown on the
// page, before GST.
export function bookSchema(book: Book) {
  const path = `/books/${book.slug}`;
  const offers = book.formats.map((option) => {
    const { price } = priceOf(option);
    return {
      "@type": "Offer",
      name: option.format === "ebook" ? "E-book" : "Paperback",
      url: url(path),
      price,
      priceCurrency: "INR",
      priceSpecification: { "@type": "UnitPriceSpecification", price, priceCurrency: "INR", valueAddedTaxIncluded: false },
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
    };
  });
  return compact({
    "@type": ["Book", "Product"],
    "@id": `${url(path)}#book`,
    name: book.title,
    url: url(path),
    image: book.coverUrl,
    description: book.description ?? book.blurb ?? undefined,
    author: { "@type": "Person", name: book.author.name, ...(book.author.mentorSlug ? { url: url(`/mentors/${book.author.mentorSlug}`) } : {}) },
    publisher: org,
    brand: { "@type": "Brand", name: SITE_NAME },
    genre: book.category?.label,
    bookFormat: book.formats.map((option) => BOOK_FORMAT[option.format]),
    offers,
  });
}

// Pricing: each plan as a product with its price, as the plan cards show them.
export function plansSchema(plans: PricingPlan[]) {
  return plans.map((plan) =>
    compact({
      "@type": "Product",
      name: `${SITE_NAME} ${plan.name}`,
      description: plan.tagline || plan.intro || undefined,
      brand: { "@type": "Brand", name: SITE_NAME },
      url: url("/pricing"),
      offers: { "@type": "Offer", url: url("/pricing"), price: plan.price, priceCurrency: "INR", availability: "https://schema.org/InStock" },
    }),
  );
}

// A page's own schema: its type (WebPage, AboutPage, ContactPage, CollectionPage…) and "Home › <page>". Takes the
// same object as pageMetadata(), so titles live in one place.
export function pageSchemas(type: string, page: { title: string; description?: string; path: string }) {
  return [webPageSchema(type, { name: page.title, description: page.description, path: page.path }), breadcrumbSchema([{ name: page.title, path: page.path }])];
}
