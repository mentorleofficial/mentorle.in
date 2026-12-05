import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { after } from "next/server";
import { publicSupabase } from "@/lib/supabase/public";

// Called by the platform's database when public data changes (Supabase triggers through pg_net, migration
// 20261202120000_mentee_site_revalidate.sql in the platform repo), so a mentor's new price, an edited event or a
// newly published book shows on the next page view instead of after the cache's own few minutes.
//
// POST /api/revalidate   header x-revalidate-secret: <REVALIDATE_SECRET>
//   body {"table": "mentorship_offerings", "key": "<mentor user id>"}   (key: which page; may be null)
//
// 1. Clears the cached data for that table (the cacheTag()s in src/lib/**/queries.ts; `expire: 0`, so no old copy
//    is served from the data cache).
// 2. After responding, requests the affected pages itself. A prerendered page is rebuilt on its first visit after
//    being cleared, and that one visit still gets the old copy; this way it's this request, not a mentee.
type Target = { tags: string[]; pages: (key: string | null) => Promise<string[]> };

const mentorPages = async (userId: string | null) => {
  const slug = userId ? await mentorSlug(userId) : null;
  return [...(slug ? [`/mentors/${slug}`] : []), "/mentors", "/"];
};

const TARGETS: Record<string, Target> = {
  mentorship_offerings: { tags: ["mentors"], pages: mentorPages },
  mentor_profiles: { tags: ["mentors"], pages: mentorPages },
  mentor_availability: { tags: ["mentors"], pages: mentorPages },
  mentor_availability_overrides: { tags: ["mentors"], pages: mentorPages },
  users: { tags: ["mentors"], pages: mentorPages },
  featured_mentors: { tags: ["featured-mentors"], pages: async () => ["/"] },
  events_programs: { tags: ["events"], pages: async (slug) => [...(slug ? [`/events/${slug}`] : []), "/events", "/"] },
  resources: { tags: ["books"], pages: async (slug) => [...(slug ? [`/books/${slug}`] : []), "/books", "/"] },
  resource_formats: {
    tags: ["books"],
    pages: async (resourceId) => {
      const slug = resourceId ? await bookSlug(resourceId) : null;
      return [...(slug ? [`/books/${slug}`] : []), "/books", "/"];
    },
  },
  resource_categories: { tags: ["books"], pages: async () => ["/books"] },
  subscription_plans: { tags: ["plans"], pages: async () => ["/pricing", "/"] },
  // Tier pricing (platform migration 20261204120000): a grid save also reprices offerings (sent as
  // mentorship_offerings); the payouts show on Become a Mentor, tier names on mentor cards and profiles.
  tier_session_prices: { tags: ["tier-pricing"], pages: async () => ["/become-a-mentor"] },
  mentor_tiers: { tags: ["tier-pricing", "mentors"], pages: async () => ["/become-a-mentor", "/mentors", "/"] },
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9][a-z0-9-]{0,120}$/;

// The mentor's public page, if they have one (the RPC accepts a user id and returns the canonical slug).
async function mentorSlug(userId: string) {
  if (!UUID.test(userId)) return null;
  const { data } = await publicSupabase().rpc("get_public_mentor", { _slug_or_id: userId });
  const row = (data as { slug: string | null; is_active: boolean }[] | null)?.[0];
  return row?.is_active && row.slug ? row.slug : null;
}

async function bookSlug(resourceId: string) {
  if (!UUID.test(resourceId)) return null;
  const { data } = await publicSupabase().from("resources").select("slug").eq("id", resourceId).maybeSingle();
  return (data?.slug as string | undefined) ?? null;
}

function authorised(request: Request) {
  const expected = process.env.REVALIDATE_SECRET ?? "";
  const given = request.headers.get("x-revalidate-secret") ?? "";
  if (expected.length < 16 || given.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

export async function POST(request: Request) {
  if (!authorised(request)) return Response.json({ error: "unauthorised" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { table?: unknown; key?: unknown };
  const target = typeof body.table === "string" ? TARGETS[body.table] : undefined;
  if (!target) return Response.json({ error: "unknown table" }, { status: 400 });
  const key = typeof body.key === "string" && (UUID.test(body.key) || SLUG.test(body.key)) ? body.key : null;

  for (const tag of target.tags) revalidateTag(tag, { expire: 0 });

  const origin = new URL(request.url).origin;
  after(async () => {
    const paths = await target.pages(key).catch(() => []);
    // One at a time: the first rebuilds the shared data, the rest reuse it.
    for (const path of paths) {
      await fetch(`${origin}${encodeURI(path)}`, { headers: { accept: "text/html" }, cache: "no-store", signal: AbortSignal.timeout(15000) }).catch(() => undefined);
    }
  });
  return Response.json({ revalidated: target.tags });
}
