import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Real 404s for unknown mentors, events and books. Those pages stream their shell before looking the slug up, so on
// their own an unknown slug shows the not-found page with status 200 (a "soft 404" to search engines). This checks
// the slug first, the same way the page does (public reads with the anonymous key), and answers unknown ones with
// the not-found page and status 404.
//
// - Only full page loads are checked: client navigations and prefetches already show the not-found page, and
//   crawlers always load the document.
// - Results are remembered per slug (found: 10 minutes, not found: 1 minute, so a newly published page is
//   reachable within a minute).
// - Fail open: if the database is slow or unreachable the request goes through and the page decides, as before.

// Client-side requests (RSC navigations, prefetches, router.refresh()) never reach the proxy: in Next 16.4, running
// a proxy on them, even one that only returns NextResponse.next(), cut router.refresh()'s stream on these pages
// ("Connection closed", React error #412) and the page went blank. Matchers must be literal (Next reads them at build
// time), hence the repetition.
export const config = {
  matcher: [
    { source: "/mentors/:slug", missing: [{ type: "header", key: "rsc" }, { type: "header", key: "next-router-prefetch" }] },
    { source: "/events/:slug", missing: [{ type: "header", key: "rsc" }, { type: "header", key: "next-router-prefetch" }] },
    { source: "/books/:slug", missing: [{ type: "header", key: "rsc" }, { type: "header", key: "next-router-prefetch" }] },
  ],
};

type Kind = "mentors" | "events" | "books";
const FOUND_TTL = 10 * 60_000;
const MISSING_TTL = 60_000;
const MAX_ENTRIES = 2000;
const seen = new Map<string, { exists: boolean; at: number }>();

async function lookup(kind: Kind, slug: string): Promise<boolean | null> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !key) return null;
  const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  const value = encodeURIComponent(slug);
  try {
    const response =
      kind === "mentors"
        ? // Same as getMentorProfile(): an active mentor whose canonical slug is exactly this one.
          await fetch(`${base}/rest/v1/rpc/get_public_mentor`, { method: "POST", headers, body: JSON.stringify({ _slug_or_id: slug }), signal: AbortSignal.timeout(2500) })
        : kind === "events"
          ? await fetch(`${base}/rest/v1/events_programs?select=slug&slug=eq.${value}&limit=1`, { headers, signal: AbortSignal.timeout(2500) })
          : await fetch(`${base}/rest/v1/resources?select=slug&slug=eq.${value}&kind=eq.book&status=eq.published&limit=1`, { headers, signal: AbortSignal.timeout(2500) });
    if (!response.ok) return null;
    const rows = (await response.json()) as { slug?: string; is_active?: boolean }[];
    if (kind === "mentors") return rows.some((row) => row.is_active && row.slug === slug);
    return rows.length > 0;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const isDocument =
    request.method === "GET" && !request.headers.has("rsc") && !request.headers.has("next-router-prefetch") && (request.headers.get("accept") ?? "").includes("text/html");
  if (!isDocument) return NextResponse.next();

  const [, kind, raw] = request.nextUrl.pathname.split("/") as [string, Kind, string];
  let slug: string;
  try {
    slug = decodeURIComponent(raw);
  } catch {
    return NextResponse.rewrite(new URL("/_not-found-page", request.url), { status: 404 });
  }

  const cacheKey = `${kind}/${slug}`;
  const cached = seen.get(cacheKey);
  let exists = cached && Date.now() - cached.at < (cached.exists ? FOUND_TTL : MISSING_TTL) ? cached.exists : null;
  if (exists === null) {
    const result = await lookup(kind, slug);
    if (result === null) return NextResponse.next();
    exists = result;
    if (seen.size >= MAX_ENTRIES) seen.delete(seen.keys().next().value!);
    seen.set(cacheKey, { exists, at: Date.now() });
  }
  if (exists) return NextResponse.next();
  // Any path with no page renders src/app/not-found.tsx with status 404.
  return NextResponse.rewrite(new URL("/_not-found-page", request.url), { status: 404 });
}
