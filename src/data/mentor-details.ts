// Mentor profile pages (/mentors/<slug>). `MentorProfile` mirrors the platform's data field for field; it is
// loaded by src/lib/mentors/queries.ts from:
//   get_public_mentor → full_name, avatar_url, headline, bio, expertise, years_experience, current_organization,
//                       current_role, linkedin_url, portfolio_url, experiences (jsonb)
//   list_public_offerings (filtered by mentor) → title, description, duration_minutes, price
// Mentors won't edit their profiles before launch, so the page uses only these fields: anything the design shows
// that the platform doesn't store is generated from them or hidden (see `mentorView`). Only name, bio,
// years_experience and at least one expertise tag are required on the platform; everything else may be empty.

export type MentorOffering = {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  price: number; // INR, 0 = free
  hasOpenTimes: boolean; // any open slot in the next 90 days (mentor_open_slots)
  plusEligible: boolean; // a plan's free session can book it (mentorship_offerings.plus_eligible)
  sessionCount: number; // 2+ = a course: every session booked (and paid for) at once; price is the course total
  scheduleMode?: "mentee_picks" | "fixed"; // fixed = a group (invite only): the mentor set the dates; price covers the upcoming ones
  coverImageUrl?: string | null; // a course's optional cover (platform migration 20261215120000_mentor_offering_tools)
};

// Platform `experiences` item: start_date / end_date are "YYYY-MM"; no end_date = current role.
export type MentorExperience = {
  title: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  description?: string;
};

export type MentorProfile = {
  userId: string;
  slug: string;
  fullName: string;
  avatarUrl: string | null;
  headline: string | null;
  bio: string;
  expertise: string[];
  yearsExperience: number;
  tierName: string | null; // set by admins on the platform; decides the price of paid sessions
  currentOrganization: string | null;
  currentRole: string | null;
  linkedinUrl: string | null;
  portfolioUrl: string | null;
  experiences: MentorExperience[];
  offerings: MentorOffering[];
};

// --- Derived display values: generated from the mentor's own fields, never invented -------------------------

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const TAGLINE_TAG_MAX = 18; // longer tags make an unreadable uppercase line, so the tagline is skipped

export const formatMonth = (yyyyMm: string) => {
  const [year, month] = yyyyMm.split("-").map(Number);
  return month ? `${MONTHS[month - 1]} ${year}` : String(year);
};

// Member discounts can leave paise (₹449.10): always two decimals then, like Cashfree's checkout shows.
export const formatPrice = (price: number) =>
  price > 0 ? `₹${price.toLocaleString("en-IN", { minimumFractionDigits: price % 1 ? 2 : 0, maximumFractionDigits: 2 })}` : "Free";

export function mentorView(mentor: MentorProfile) {
  const firstName = mentor.fullName.split(" ")[0];
  const roleLine = [mentor.currentRole, mentor.currentOrganization].filter(Boolean).join(" · ");
  const shortTags = mentor.expertise.filter((tag) => tag.length <= TAGLINE_TAG_MAX).slice(0, 3);
  return {
    firstName,
    // "Strategy. Brand. Growth." from the first three short expertise tags.
    tagline: shortTags.length >= 2 ? shortTags.map((tag) => `${tag}.`).join(" ") : null,
    // No headline: fall back to "Role at Organization"; the role line underneath is then dropped.
    headline: mentor.headline || (mentor.currentRole && mentor.currentOrganization ? `${mentor.currentRole} at ${mentor.currentOrganization}` : mentor.currentRole),
    roleLine: mentor.headline ? roleLine : "",
    bioParagraphs: mentor.bio.split(/\n\s*\n|\n/).map((paragraph) => paragraph.trim()).filter(Boolean),
  };
}

export const mentorDetailCopy = {
  yearsLabel: "Years of Experience",
  tierLabel: (tierName: string) => `${tierName} mentor`,
  bookSession: "Book a Session",
  linkedin: "LinkedIn",
  portfolio: "Portfolio",
  photoAlt: (name: string) => `${name}, mentor on Mentorle`,
  // Search result description lead and breadcrumb trail (src/app/mentors/[slug]/page.tsx).
  metaLead: (name: string) => `Book a 1:1 session with ${name} on Mentorle.`,
  breadcrumbParent: "Find a Mentor",
  aboutEyebrow: "About the mentor",
  aboutTitle: (firstName: string) => `About ${firstName}`,
  // Featured programs: the mentor's courses (offerings with several sessions). No Figma (SPEC-VS-DESIGN, CO rows).
  // Shown only to a signed-in mentee this mentor invited (invite-only sessions, courses and groups).
  invitedEyebrow: "Invited",
  invitedTitle: (firstName: string) => `Just for you\nfrom ${firstName}`,
  invitedIntro: "These aren't on the public profile. Only mentees the mentor invited can book them.",
  programsEyebrow: "Featured programs",
  programsTitle: (firstName: string) => `Courses with\n${firstName}`,
  programsIntro: "Several sessions with the same mentor, at times you pick. Choose a time for every session and book them in one go.",
  programTag: (n: number) => `Course · ${n} sessions`,
  programLength: (n: number, minutes: number) => `${n} × ${minutes} min`,
  programTotal: (price: string) => `${price} for the course`,
  programPerSession: "a session",
  bookProgram: "Book the Course",
  programUnavailable: "Not taking bookings yet",
  sessionsEyebrow: "Sessions",
  sessionsTitle: (firstName: string) => `Book time with\n${firstName}`,
  durationLabel: "Duration",
  priceLabel: "Price",
  minutes: (n: number) => `${n} min`,
  noSessions: (firstName: string) => `${firstName} hasn’t published sessions yet. Check back soon.`,
  expertiseEyebrow: "Expertise",
  expertiseTitle: "Areas of\nExpertise",
  expertiseIntro: (firstName: string) => `${firstName} can help you with:`,
  experienceEyebrow: "Experience",
  experienceTitle: "Professional\nExperience",
  present: "Present",
  banner: {
    title: "Ready to take your next step?",
    // Booking isn't built yet; both "Book a Session" buttons scroll to the session list (logged).
    primaryCta: { label: "Book a Session", href: "#sessions" },
    secondaryCta: { label: "Explore Mentorle Plus", href: "/pricing" },
  },
};
