// Seeds a LOCAL Supabase stack (the platform's schema) with sample mentors, offerings, events and test logins,
// so mentorle.in can be developed against real queries without touching production.
//
//   node scripts/seed-local-supabase.mjs
//
// Reads NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from .env.development.local and refuses to run
// against anything but localhost. Safe to re-run: users are reused by email and rows are upserted.
import { readFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.development.local", import.meta.url), "utf8")
    .split(/\r?\n/)
    .map((line) => line.match(/^([A-Z0-9_]+)=(.*)$/))
    .filter(Boolean)
    .map(([, key, value]) => [key, value.replace(/^"|"$/g, "")]),
);

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(url ?? "")) {
  throw new Error(`Refusing to seed ${url}: this script only runs against a local Supabase stack.`);
}

const PASSWORD = "Mentorle@123";

async function api(path, { method = "GET", body, prefer } = {}) {
  const res = await fetch(`${url}${path}`, {
    method,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      ...(prefer ? { Prefer: prefer } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${text}`);
  return text ? JSON.parse(text) : null;
}

// Creates (or finds) a confirmed user. The role goes in app_metadata, as the platform's admin tools now do,
// so handle_new_user assigns it.
async function ensureUser({ email, fullName, role, avatarUrl = null }) {
  const [existing] = await api(`/rest/v1/users?email=eq.${encodeURIComponent(email)}&select=id`);
  let id = existing?.id;
  if (!id) {
    const created = await api("/auth/v1/admin/users", {
      method: "POST",
      body: { email, password: PASSWORD, email_confirm: true, user_metadata: { full_name: fullName }, app_metadata: { role } },
    });
    id = created.id;
  }
  await api(`/rest/v1/users?id=eq.${id}`, { method: "PATCH", body: { full_name: fullName, avatar_url: avatarUrl } });
  return id;
}

const upsert = (table, rows, onConflict) =>
  api(`/rest/v1/${table}?on_conflict=${onConflict}`, {
    method: "POST",
    body: rows,
    prefer: "resolution=merge-duplicates,return=representation",
  });

// --- Mentors (from src/data/mentors.ts and src/data/mentor-details.ts) ---------------------------------------

const mentors = [
  {
    slug: "neeru-sood",
    fullName: "Neeru Sood",
    avatarUrl: "/homepage/community/arjun-malhotra.webp",
    domain: "startups",
    profile: {
      headline: "Business Coach & Consultant | Leadership & Personal Branding Expert | AI-Powered Digital Marketing Strategist",
      bio: [
        "Neeru Sood is a Business Consultant and Brand Growth Consultant with over 20 years of experience helping startups, small businesses, and established organizations strengthen their brands and achieve sustainable growth.",
        "Through strategic thinking, creative direction, and digital execution, she helps businesses define their positioning, build meaningful brand identities, and create marketing strategies that deliver measurable results.",
        "As the founder of Prep4Success, Neeru brings together business strategy, branding, digital marketing, and entrepreneurial education to help professionals and organizations turn ideas into impactful outcomes.",
      ].join("\n\n"),
      expertise: [
        "Personal & Business Branding",
        "Strategic Marketing & AI-Powered Digital Marketing",
        "Entrepreneurship Education & Empowerment",
        "Brand Building & Brand Management",
        "Content Strategy, Creation & Marketing",
        "Personal Branding Workshops",
        "Digital Marketing Consulting & Expert Talks",
      ],
      years_experience: 22,
      current_organization: "Prep4Success",
      current_role: "Business Consultant & Brand Growth Consultant",
      linkedin_url: "https://www.linkedin.com/",
      portfolio_url: "https://www.prep4success.in/",
      experiences: [
        {
          company: "Prep4Success",
          title: "Business Consultant & Brand Growth Consultant",
          location: "New Delhi, India",
          start_date: "2025-08",
          end_date: "",
          description:
            "Helping businesses, professionals, and institutions strengthen brand positioning, improve digital visibility, and achieve measurable growth through integrated strategy, creative execution, and education.",
        },
        {
          company: "Independent Consulting",
          title: "Strategic Business & Brand Consulting",
          location: "New Delhi, India",
          start_date: "2020-01",
          end_date: "2025-08",
          description:
            "Advised businesses on strategic planning, market positioning, performance-driven marketing, website development, brand identity, and social media management.",
        },
      ],
    },
    offerings: [
      {
        title: "One-on-One Business & Brand Growth Consultation",
        description:
          "Get personalized guidance on business strategy, brand positioning, marketing challenges, and growth opportunities. Discuss your goals, explore practical solutions, and leave with clear next steps.",
        duration_minutes: 45,
        is_free: true,
        category: "General Mentorship",
      },
      {
        title: "Personal Branding Audit",
        description: "A focused review of your LinkedIn, portfolio and positioning, with a prioritised list of fixes.",
        duration_minutes: 30,
        category: "Career Guidance",
      },
      {
        // Invite only: hidden from her profile; the test mentee is invited below (see /invites).
        title: "Brand Strategy Deep Dive",
        description: "A private hour on your brand strategy, for mentees Neeru has invited.",
        duration_minutes: 60,
        category: "General Mentorship",
        visibility: "invite_only",
      },
      {
        // Courses (several sessions booked at once): featured on her profile.
        title: "Brand Growth Bootcamp",
        description: "Four weekly sessions to build your brand from positioning to a content plan, with homework between sessions.",
        duration_minutes: 60,
        category: "General Mentorship",
        session_count: 4,
      },
      {
        title: "LinkedIn Makeover Sprint",
        description: "Three short sessions: audit your profile, rewrite it together, then plan a month of posts.",
        duration_minutes: 30,
        category: "Career Guidance",
        is_free: true,
        session_count: 3,
      },
    ],
  },
  {
    slug: "arjun-malhotra",
    tier: "lead",
    fullName: "Arjun Malhotra",
    avatarUrl: "/homepage/community/arjun-malhotra.webp",
    domain: "it-software",
    profile: {
      headline: null,
      bio: "Product leader who has shipped B2B SaaS at scale. I help PMs sharpen product sense and prepare for interviews.",
      expertise: ["Product management", "Growth", "B2B SaaS", "PM interviews"],
      years_experience: 12,
      current_organization: "Ex-Microsoft",
      current_role: "Head of Product",
    },
    offerings: [
      { title: "PM Interview Mock", description: "A full product-sense mock interview with written feedback.", duration_minutes: 60, category: "Mock Interview" },
    ],
  },
  {
    slug: "meera-kapoor",
    tier: "elite",
    fullName: "Meera Kapoor",
    avatarUrl: "/homepage/community/meera-kapoor.webp",
    domain: "startups",
    profile: {
      headline: "Founder, ex-McKinsey. Fundraising and go-to-market for early-stage startups.",
      bio: "I help founders tighten their pitch, plan their raise and pick the right first market.",
      expertise: ["Fundraising", "Pitch decks", "Go-to-market", "Consulting"],
      years_experience: 10,
      current_organization: "Ex-McKinsey",
      current_role: "Founder",
    },
    offerings: [],
  },
  {
    slug: "rohan-mehta",
    tier: "verified",
    fullName: "Rohan Mehta",
    avatarUrl: null, // exercises the initials fallback
    domain: "academics",
    profile: {
      headline: null,
      bio: "Design director. Portfolio reviews and design career planning.",
      expertise: ["UX design", "Portfolio reviews", "Design careers"],
      years_experience: 8,
      current_organization: "Ex-Adobe",
      current_role: "Design Director",
    },
    offerings: [
      { title: "Portfolio Review", description: "Walk me through two case studies; leave with concrete edits.", duration_minutes: 45, category: "Portfolio Review" },
    ],
  },
];

const mentorIds = {};
for (const [i, mentor] of mentors.entries()) {
  const email = i === 0 ? "mentor@mentorle.local" : `${mentor.slug}@mentorle.local`;
  const userId = await ensureUser({ email, fullName: mentor.fullName, role: "mentor", avatarUrl: mentor.avatarUrl });
  await upsert(
    "mentor_profiles",
    [{ user_id: userId, slug: mentor.slug, domain: mentor.domain, tier: mentor.tier ?? "starter", is_active: true, experiences: [], ...mentor.profile }],
    "user_id",
  );
  // Prices come from the tier pricing grid (the database fills them in); offerings only say whether they're free.
  await api(`/rest/v1/mentorship_offerings?mentor_id=eq.${userId}`, { method: "DELETE" });
  if (mentor.offerings.length) {
    await api("/rest/v1/mentorship_offerings", {
      method: "POST",
      body: mentor.offerings.map((offering) => ({ is_free: false, visibility: "public", session_count: 1, ...offering, mentor_id: userId, status: "active" })),
    });
  }
  mentorIds[mentor.slug] = userId;
  console.log(`mentor   ${mentor.slug.padEnd(16)} ${email}`);
}

// Homepage featured mentors (normally picked in the platform's Admin → Settings → Homepage).
const featured = ["neeru-sood", "meera-kapoor", "rohan-mehta"];
await api("/rest/v1/featured_mentors?position=gte.1", { method: "DELETE" });
await api("/rest/v1/featured_mentors", { method: "POST", body: featured.map((slug, i) => ({ position: i + 1, mentor_id: mentorIds[slug] })) });
console.log(`featured ${featured.join(", ")}`);

// --- Events (from src/data/event-details.ts, upcoming ones moved into the future) ---------------------------

const adminId = await ensureUser({ email: "admin@mentorle.local", fullName: "Local Admin", role: "admin" });
const menteeId = await ensureUser({ email: "mentee@mentorle.local", fullName: "Test Mentee", role: "mentee" });

// The test mentee has finished onboarding, so it can book sessions and register for events straight away.
await upsert(
  "mentee_profiles",
  [{ user_id: menteeId, headline: "Final-year student", goals: "Get ready for product interviews.", interests: ["Product", "Design", "Data"], preferred_mentor_areas: ["Career advice"], onboarded_at: new Date().toISOString() }],
  "user_id",
);

// Weekly hours (IST), so the mentors with sessions can be booked. day_of_week: 0 = Sunday.
const weeklyHours = {
  "neeru-sood": [1, 2, 3, 4, 5].map((day) => ({ day_of_week: day, start_time: "10:00", end_time: "13:00" })),
  "arjun-malhotra": [2, 4].map((day) => ({ day_of_week: day, start_time: "18:00", end_time: "21:00" })),
  "rohan-mehta": [6, 0].map((day) => ({ day_of_week: day, start_time: "11:00", end_time: "14:00" })),
};
for (const [slug, rows] of Object.entries(weeklyHours)) {
  const mentorId = mentorIds[slug];
  await api(`/rest/v1/mentor_availability?mentor_id=eq.${mentorId}`, { method: "DELETE" });
  await api("/rest/v1/mentor_availability", { method: "POST", body: rows.map((row) => ({ ...row, mentor_id: mentorId, is_recurring: true })) });
}
console.log(`hours    ${Object.keys(weeklyHours).join(", ")}`);

// The test mentee is invited to every invite-only offering (normally sent from the platform's Offerings page).
const inviteOnly = await api("/rest/v1/mentorship_offerings?visibility=eq.invite_only&select=id,mentor_id");
if (inviteOnly.length) {
  await upsert(
    "offering_invites",
    inviteOnly.map((offering) => ({ offering_id: offering.id, mentee_id: menteeId, invited_by: offering.mentor_id, status: "invited" })),
    "offering_id,mentee_id",
  );
  console.log(`invites  ${inviteOnly.length} for mentee@mentorle.local`);
}

const events = [
  {
    slug: "from-classroom-to-boardroom",
    title: "From Classroom to Boardroom",
    subtitle: "Building Your Tech Future with Mentorle",
    event_type: "event",
    status: "completed",
    college_name: "CT University, Ludhiana",
    location: "A2 Seminar Hall, CT University, Ludhiana",
    start: "2025-10-13T11:00:00+05:30",
    registration_deadline: "2025-10-13T23:59:00+05:30",
    description:
      "Ready to turn your academic knowledge into career success? From Classroom to Boardroom is a career-focused session designed to help students prepare for the professional world.",
    learning_outcomes: "How to create a job-ready resume\nPractical interview strategies\nCareer planning techniques",
    prerequisites: "A curious mindset and willingness to learn\nA notebook or laptop",
    highlights: ["Practical career-building guidance", "Interactive discussion and Q&A", "Networking with fellow students"],
    speaker_name: "Ankit Kumar",
    speaker_linkedin: "https://www.linkedin.com/",
    speaker_github: "https://github.com/",
  },
  {
    slug: "punjab-technical-conclave",
    title: "Punjab Technical Conclave",
    subtitle: "A full-day campus summit for engineering students",
    event_type: "event",
    status: "upcoming",
    college_name: "Mentorle Campus Summits",
    location: "Campus auditorium, Punjab (confirmed on registration)",
    start: "2026-11-28T10:00:00+05:30",
    registration_deadline: "2026-11-25T23:59:00+05:30",
    max_participants: 500,
    banner_image_url: "/homepage/live-gatherings/image-2.webp",
    description:
      "A full-day campus summit featuring guest lectures from FAANG engineers and startup founders for over 500+ students.",
    learning_outcomes: "What top tech companies look for in fresh graduates\nHow founders hire their first engineers",
    prerequisites: "Currently enrolled in college\nYour college ID for entry",
    highlights: ["Guest lectures from FAANG engineers", "Founder panel and Q&A", "Networking with 500+ students"],
  },
  {
    slug: "builders-pitch-circle",
    title: "Builders Pitch Circle",
    subtitle: "Pitch to operators and angels, get unfiltered feedback",
    event_type: "other",
    status: "upcoming",
    college_name: "Mentorle Founders Circle",
    location: "Venue shared with selected founders",
    start: "2026-12-12T17:00:00+05:30",
    registration_deadline: "2026-12-05T23:59:00+05:30",
    max_participants: 12,
    description: "Early-stage founders pitch to a panel of operators and angels, then get unfiltered feedback over chai.",
    learning_outcomes: "How operators and angels judge an early-stage pitch",
    prerequisites: "An early-stage startup (idea to seed)\nA five-minute pitch deck",
    highlights: ["Five-minute pitch slot", "Feedback from operators and angels", "Chai and networking after"],
  },
];

// Multi-day events, dated from today so they stay upcoming: one with a day-by-day session list (the event form's
// "Multiple Sessions", each day with its own link) and one entered as a single range over three days.
const istDate = (daysAhead) => new Date(Date.now() + daysAhead * 86_400_000 + 5.5 * 3_600_000).toISOString().slice(0, 10);
const bootcampDays = [
  { id: "day-1", title: "Foundations: arrays and strings", date: istDate(3), start_time: "18:00", end_time: "20:00", meeting_link: "https://meet.jit.si/mentorle-dsa-day-1" },
  { id: "day-2", title: "Trees and graphs", date: istDate(4), start_time: "18:00", end_time: "20:00", meeting_link: "https://meet.jit.si/mentorle-dsa-day-2" },
  { id: "day-3", title: "Mock interviews", date: istDate(5), start_time: "18:00", end_time: "20:30", meeting_link: "https://meet.jit.si/mentorle-dsa-day-3" },
];
const multiDay = [
  {
    slug: "dsa-interview-bootcamp",
    title: "DSA Interview Bootcamp",
    subtitle: "Three evenings of problem solving with working engineers",
    event_type: "bootcamp",
    status: "upcoming",
    college_name: "Online",
    location: "Online",
    start: `${bootcampDays[0].date}T18:00:00+05:30`,
    end: `${bootcampDays[2].date}T20:30:00+05:30`,
    sessions: bootcampDays,
    registration_deadline: `${istDate(2)}T23:59:00+05:30`,
    max_participants: 200,
    description: "A three-day online bootcamp: patterns on day one, trees and graphs on day two, and live mock interviews on day three.",
    learning_outcomes: "The ten patterns behind most interview questions\nHow to talk through a solution\nWhat interviewers score",
    prerequisites: "Comfortable in one programming language",
    highlights: ["Three live evenings", "Daily practice sets", "Mock interviews on the last day"],
  },
  {
    slug: "startup-sprint-weekend",
    title: "Startup Sprint Weekend",
    subtitle: "Build and demo a product in three days",
    event_type: "workshop",
    status: "upcoming",
    college_name: "Online",
    location: "Online",
    start: `${istDate(8)}T10:00:00+05:30`,
    end: `${istDate(10)}T16:00:00+05:30`,
    sessions: [],
    meeting_link: "https://meet.jit.si/mentorle-sprint-weekend",
    registration_deadline: `${istDate(7)}T23:59:00+05:30`,
    description: "Three days, 10 AM to 4 PM: pick a problem, build a working product with mentors on call, and demo it on the last afternoon.",
    learning_outcomes: "Scoping a product you can ship in a weekend\nDemoing to a panel",
    prerequisites: "A laptop",
    highlights: ["Mentors on call all weekend", "Demo day on day three"],
  },
];

// One row per request: a bulk upsert needs every row to have the same keys.
for (const { start, ...event } of events) {
  // Three hours long, so the platform's event form accepts the dates when an event is edited.
  const end = new Date(Date.parse(start) + 3 * 60 * 60 * 1000).toISOString();
  await upsert("events_programs", [{ ...event, start_date: start, end_date: end, start_time: start, created_by: adminId }], "slug");
  console.log(`event    ${event.slug}`);
}
// Links are moved into the private event_meeting_links table by a database trigger, which only sees the real row
// id on an update (an upsert's insert step carries a new id), so rows are upserted without links, then updated.
for (const { start, end, sessions, meeting_link, ...event } of multiDay) {
  const bare = sessions.map((day) => Object.fromEntries(Object.entries(day).filter(([key]) => key !== "meeting_link")));
  await upsert("events_programs", [{ ...event, sessions: bare, start_date: start, end_date: end, start_time: start, created_by: adminId }], "slug");
  await api(`/rest/v1/events_programs?slug=eq.${event.slug}`, { method: "PATCH", body: { sessions, meeting_link: meeting_link ?? "" } });
  console.log(`event    ${event.slug} (multi-day)`);
}

console.log(`\nadmin    admin@mentorle.local\nmentee   mentee@mentorle.local (${menteeId})\npassword ${PASSWORD} for every account`);
