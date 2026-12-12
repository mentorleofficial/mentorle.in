# CLAUDE.md — mentorle.in

Guidance for Claude Code (and any developer) working in this repository.

@AGENTS.md

## What this is

The public, **mentee-facing** Mentorle website (mentorle.in): marketing pages plus, later, the mentee flows (find a mentor, booking, membership, account). The mentor and admin panel is a separate app (`../Mentorle-Version2`). Site "Become a Mentor" links go to the `/become-a-mentor` info page; its apply buttons link out to the platform (`MENTOR_APPLY_URL` in `src/data/site.ts`).

Operator: AltioraEdtech Learning (OPC) Pvt. Ltd. (legal details live in `src/data/site.ts`).

**Current scope: mostly frontend.** **Payments** go through the platform's Cashfree edge functions (`cashfree-create-order`, `cashfree-verify-order`, `cashfree-webhook`; client in `src/lib/payments/`): one-time plan passes from `/pricing` (plans managed by admins on the platform, read via `list_active_plans`), paid sessions in the booking dialog, paid events, book orders (kind `order`); Cashfree returns to `/pay-return` → `/payments/status`. Sandbox until `CASHFREE_ENV=production`. Marketing content is static, in typed data files. **Mentor and event data is live** from the platform's Supabase (`src/lib/mentors/queries.ts`, `src/lib/events/queries.ts`; never select `events_programs.meeting_link`; public RPCs, anonymous client in `src/lib/supabase/public.ts`, cached with `"use cache"` + `cacheLife("minutes")`; the platform's database triggers clear the cache the moment that data changes, by calling `/api/revalidate` with `REVALIDATE_SECRET`, set up in platform migration `20261202120000_mentee_site_revalidate`, so new prices, events and books show on the next page view; the booking dialog also re-reads the offering when it opens). `npm run dev` reads a local Docker copy of the database (`.env.development.local`, set up in `local-docs/supabase-local/`, seeded by `node scripts/seed-local-supabase.mjs`); `.env.local` and production builds read the real project. **Accounts are real** on the same project: login, signup with the 8-digit email code, forgot password and onboarding (`src/lib/auth/service.ts`, browser client with cookie sessions in `src/lib/supabase/browser.ts`), and free event registration with the attendee join link (`src/lib/events/service.ts`). **Multi-day events** (platform migration `20261210120000_multi_day_events`): each event's days come from the computed `event_days` column (no links; per-day links via `get_event_meeting_links`, shared on the page by `src/lib/events/links.ts`); event pages show a Schedule, My sessions lists registered event days (`src/lib/events/myEvents.ts`), registering sends the platform's `send-event-email` (every day plus a calendar file), and `send-session-reminders` emails a reminder before each day. **Booking free sessions** works from mentor profiles (`src/components/booking/`, `src/lib/booking/service.ts`): open times from `mentor_open_slots` (public), booking only through the `book_session` database function (it validates everything), confirmation emails via the platform's `send-booking-email` (session id only). Paid sessions use checkout (member discounts, and a plan's free sessions through `book_plus_session`). **Invite-only offerings** (platform migration `20261210130000_offering_invites`): an offering with `visibility = invite_only` never shows on public pages (`list_public_offerings` leaves it out); mentors invite mentees from the platform, the mentee gets a notification (`offering_invite` → `/invites`) and the platform's `send-invite-email`, and `/invites` lists them via `my_offering_invites` (`src/lib/invites/service.ts`, `src/components/invites/`); the database checks the invite on every booking path. **Courses and refunds** (platform migration `20261211120000_courses_and_refunds`): an offering with `session_count` > 1 is a course (up to 10 sessions, all within 90 days, priced tier price × sessions, no plan free sessions); profiles show courses under Featured programs (`src/components/mentor-details/FeaturedPrograms.tsx`, `src/components/ui/CenteredCarousel.tsx`), the booking dialog picks a time per session, free courses book through `book_course` and paid ones through checkout kind `course`; the sessions share `series_id` ("Session 2 of 4") and one `send-course-email`. Cancelled paid sessions, cancelled paid events and failed paid bookings go on the platform's `refund_requests` list (Admin → Refunds), and an admin approves each one (Cashfree via `approve-refund`, or recorded by hand). **Groups** (platform migration `20261212120000_group_series`): an offering with `schedule_mode = fixed` is a group: always invite only, up to 10 dates the mentor sets on the platform (`offering_schedule`, one shared link, any number of members); `/invites` shows it and the booking dialog joins every upcoming date (`group_schedule`, `join_group`, or checkout kind `group`; price a session × upcoming dates); members' sessions carry `schedule_id`, mentors move or cancel dates for everyone and the platform's `send-group-email` tells the members. **Mentor tiers and fixed pricing** (platform migration `20261204120000_mentor_tier_pricing`): mentors don't set prices; a paid offering's price comes from the admin grid of tier × length (15/30/45/60/90 min, Admin → Settings → Payments → Session pricing) and the database fills in `mentorship_offerings.price`; admins assign tiers; the mentor payout is saved on the order at checkout. The site shows the tier name on mentor cards and profiles, and live payouts on Become a Mentor (`src/lib/mentors/tiers.ts`, `list_tier_payouts`). Paid group events keep the mentor's own price. **Signed-in pages:** My sessions (`/sessions`, `src/lib/sessions/service.ts`; ratings with the platform's survey, action items in `src/lib/sessions/actionItems.ts`), Account (`/account`: the onboarding fields, resume (`src/lib/resume/service.ts`, private bucket, signed links), password, log out) and the header notification bell (`src/lib/notifications/store.ts`, the platform's `notifications` rows, realtime plus a one-minute refresh). Mentees can't cancel or reschedule; their mentor or an admin can. **Books** (`src/lib/books/`, `src/components/books/`, `src/components/orders/`): catalogue from the platform's `resources` / `resource_formats` (managed in Admin → Books, cached for minutes), prices always from the `my_resource_price` RPC (the server re-prices at checkout in `create_resource_order`), e-books from the private `resource-files` bucket via signed links, orders handled in Admin → Book orders, emails by the platform's `send-order-email`. The 8 launch books are loaded with the platform's `scripts/seed-books.mjs`. **Event mode** (Admin → Event mode on the platform): while it's on, signup is the quick form with no email code (`event-quick-signup` edge function, refused when it's off), new mentees are entered into the lucky draw, and `/live` shows attendees the draw countdown and their own result (no names) (`src/lib/event/service.ts`, `src/components/event/`). They make the same calls and write the same `users` / `mentee_profiles` / `event_participants` rows as the platform's mentee screens, so accounts work on both sites. Mentor and admin accounts are sent to the platform (sessions aren't shared). Reset-email buttons return to the site that asked (`/reset-password` here). Locally, emails (with codes) land in Mailpit at http://127.0.0.1:57324. mentorle.in is replacing the platform's mentee side, so keep new account features shaped like the platform's data.

## Stack

- Next.js 16 (App Router, `cacheComponents` + `partialPrefetching` on, Turbopack), React 19, TypeScript
- Tailwind CSS v4 — CSS-first config in `src/app/globals.css` (`@theme`), no `tailwind.config.js`
- GSAP 3 + `@gsap/react` (animations, ScrollTrigger), Lenis (smooth scroll)
- Font: **Manrope only**, via `next/font/google` in `src/app/layout.tsx`
- Hosted on Vercel. Server code runs in **Mumbai (`bom1`, `vercel.json`)**, next to the Supabase project (ap-south-1): every page build makes several database calls, and from the default US region each cost ~200ms (mentor profiles took 4–5s on a cache miss). Move both together or neither.
- Images: `next/image` (or `getImageProps`) for local files and the Supabase project's public storage (`canOptimizeImage` in `src/lib/images.ts`); links to other hosts load `unoptimized`.

## Commands

```bash
npm run dev     # dev server
npm run lint    # ESLint — must pass
npm run build   # production build — must pass
npm start       # serve the production build
npm run routes  # regenerate the sitemap's page list (also runs before dev/build; lint fails if it's stale)
npm run offers:check  # monthly: check every offer's claim link (dead links fail)
npm run offers:logos  # fetch logos for new offers from their `site` (add `-- --all` to refetch, or slugs); overrides in the script
npm run images  # convert PNG/JPG in public/ to WebP and update references (see the optimize-assets skill)
npm run seo:check  # crawl the sitemap of a running production build (default http://localhost:3000): titles, descriptions, canonicals, h1s, alts, JSON-LD, robots/llms.txt, real 404s
```

There's no test suite yet. Verify UI changes by building, running the app and checking screenshots at multiple widths (see the checklist below).

## Where things are

```
src/app/                  routes (layout.tsx, page.tsx per route), globals.css (design tokens)
src/components/layout/    SiteHeader, SiteFooter (shared by every page)
src/components/ui/        reusable primitives: ButtonLink, SectionHeader, SplitRow, IconCard, IconCardSection, ArrowControls, ProgressiveBlur, ScrollRevealText
src/components/motion/    ScrollAnimations (data-attribute animation runner), SmoothScroll (Lenis), CountUp
src/components/forms/     form primitives (TextField, PasswordField, PhoneField, DateField, OtpInput, ChipInput, Checkbox, SubmitButton)
src/lib/auth/             Supabase auth service, AuthProvider/useAuth, zod schemas (ported from the platform)
src/components/<page>/    page-specific sections (components/account/, components/sessions/, components/booking/, components/auth/, components/onboarding/, components/event-detail/, components/mentor-details/, components/home/, components/mentors/, components/pricing/, components/speakers/, components/become-a-mentor/, components/events/, components/enterprise/, components/community/, components/offers/, components/books/, components/orders/, components/about/, components/contact/)
src/data/site.ts          nav, footer columns, social links, company/legal info, external URLs
src/data/seo.ts           default title/description, share image, organisation line, /llms.txt copy
src/lib/seo/              pageMetadata() (every page's metadata), schema.ts (JSON-LD builders), routes.ts (private / noindex pages)
src/proxy.ts              real 404 status for unknown mentor / event / book slugs
src/data/<page>.ts        all copy, image paths and image sizes for that page
public/<page>/            assets for that page (e.g. public/homepage/)
docs/DESIGN-SYSTEM.md     colours, type scale, spacing, components, motion, responsive rules, gotchas
docs/SPEC-VS-DESIGN.md    running list of differences between the spec documents and the Figma
scripts/convert-to-webp.mjs  PNG/JPG → WebP converter (npm run images)
scripts/generate-routes.mjs  lists the pages in src/app for the sitemap (src/lib/seo/; private pages listed in src/lib/seo/routes.ts)
.claude/skills/           project skills (optimize-assets)
```

**Private working docs** (plans, research PDFs) go in `local-docs/`, which is gitignored.

**Design and spec source material lives outside the repo** in `../mentorle-context/mentorle.in/` (i.e. `C:\Programming\BeezTech\Mentorle-V2\mentorle-context\mentorle.in\`), so no git operation can delete it: the spec PDFs, `IMPLEMENTATION-CONTEXT.md`, Figma PNG exports in `figma/<page>/`, and original images replaced by WebP in `originals/`. Read it from there; never copy it into the repo.

## Standing rules

1. **Read `docs/DESIGN-SYSTEM.md` before building or changing any UI.** Reuse its tokens, type scale, spacing and components. Every page must look like it belongs with the homepage. If a new page introduces a genuinely new pattern, add it to the design system doc in the same change.
2. **Figma wins over the spec documents.** When the design and the specs (`../mentorle-context/mentorle.in/*.pdf`, `IMPLEMENTATION-CONTEXT.md`) disagree, build what the design shows, then **add a row to `docs/SPEC-VS-DESIGN.md`**. The user takes that file to their senior for decisions.
3. **Match the design precisely.** Measure from the Figma export (see the workflow below); don't eyeball sizes. Card/image sizes, font sizes, letter-spacing and colours have all been verified against the design. Keep it that way.
4. **`rem` units only** for sizes (px ÷ 16), so the layout scales on large screens. See DESIGN-SYSTEM §1.
5. **Copy goes in `src/data/*.ts`**, never hard-coded in components. Mark placeholder copy with a comment and log it in `SPEC-VS-DESIGN.md`.
6. **Animations through the motion system** (`data-hero`, `data-animate`, `data-parallax`, `CountUp`), not ad-hoc libraries. Respect reduced motion.
7. **Don't add visual hacks the design doesn't have** (extra gradients, vignettes, shading, decorative icons) without asking. The user has rejected these before.
8. The footer's **Grievance Officer block is legally required** (DPDP Act). Never remove it.
9. **All raster images in `public/` are WebP.** Whenever the user adds or updates PNG/JPG assets, run the `optimize-assets` skill (`npm run images`) before using them. Originals are kept in `../mentorle-context/mentorle.in/originals/`.
10. Only commit when the user asks.

## Building a new page — workflow

1. **Find the design** in `../mentorle-context/mentorle.in/figma/<page>/`. Only Home, Find a Mentor, Mentorle Plus and Speaker Hub exist so far; other pages are still being designed, so ask before building one with no design.
2. **Slice the export to read it at full size.** The PNGs are 2880px wide (a 1440 frame at 2×), too tall to view whole. With PyMuPDF (`import pymupdf`), open the PNG, then `page.get_pixmap(clip=Rect(...))` in ~720-design-px tall bands. 1 design px = 2 image px. Sample exact colours with `pixmap.pixel(x, y)`.
3. **Measure, then map to the design system.** Most values will already exist in DESIGN-SYSTEM. Measure any new text by comparing its rendered width/height against the export.
4. **Move assets** for the page into `public/<page>/` (keep `../mentorle-context/mentorle.in/` as the untouched source). Check images for baked-in text, then **convert them to WebP** with `npm run images -- public/<page>` (the `optimize-assets` skill).
5. **Write `src/data/<page>.ts`**, then sections in `src/components/<page>/`, composed in `src/app/<route>/page.tsx`. Sections are server components; only interactive parts are `"use client"`.
6. **Add motion** with data attributes (headers already animate via `SectionHeader`).
7. **Verify:** `npm run lint` and `npm run build` pass. Run the production build and screenshot at **375, 768, 1024, 1440, 1728, 1920** wide: no horizontal scroll, nothing hidden after scrolling, and a clean console in both `npm run dev` (only React DevTools / HMR notices) and production. Compare the 1440 render section by section against the Figma.
8. **Metadata and schema:** `export const metadata = pageMetadata(page)` and `<JsonLd data={pageSchemas(...)} />` (see DESIGN-SYSTEM "Page metadata and structured data"); private or thin pages get `noindex` and a line in `src/lib/seo/routes.ts`. Add public pages to `llms.sections` in `src/data/seo.ts`.
9. **Add the route to `BUILT_ROUTES` in `src/lib/routes.ts`** so links to it get prefetched again (links to unbuilt routes skip prefetch to avoid 404s in the console).
10. **Update `docs/SPEC-VS-DESIGN.md`** (and DESIGN-SYSTEM if you added a pattern).

## Routes (planned)

Built: `/`, `/mentors` (Find a Mentor), `/pricing` (Mentorle Plus), `/speaker-hub`, `/speaker-hub/request` (speaker request, a modal over the Speaker Hub via `@auth/(.)speaker-hub/request`; admins handle requests on the platform), `/offers` (student offers, data in `src/data/offers.ts`), `/books` and `/books/<slug>` (Mentorle Books; the book opens as a modal via `@auth/(.)books/[slug]` and holds the whole buy flow), `/orders` (My orders: e-book downloads and parcel tracking), `/about`, `/contact` (the form saves to the platform's `contact_messages` via `submit_contact_message`, Admin → Messages, and `send-contact-email` copies it to support@mentorle.in; `?enquiry=` preselects the type), `/become-a-mentor`, `/events` (Events & Summits), `/events/<slug>` (event detail, from the database), `/mentors/<slug>` (mentor profile, from the database), `/enterprise` (Universities & Enterprise), `/community`, `/login`, `/signup`, `/forgot-password`, `/reset-password` (modals over the current page via the `@auth` intercepting routes) and `/onboarding` (mentee profile wizard, also a modal), `/privacy`, `/terms`, `/mentor-terms`, `/cancellation-and-refund-policy` and `/community-guidelines` (legal and policy pages, one file per document in `src/data/legal/`, word for word from the client's documents; the legacy `/privacy-policy`, `/terms-of-service`, `/refund-policy` etc. redirect to them; mentors must accept the Mentor Terms when applying on the platform), `/sessions` (My sessions), `/invites` (invite-only sessions a mentor invited the mentee to), `/account` (signed-in mentee pages) , `/payments/status` (after Cashfree checkout; `/pay-return` is its route handler) `/jobs/<id>/apply` (Huptle one-click apply, see `src/lib/jobs/huptle.ts`; jobs show in the /events opportunity feed) and `/live` (event mode's lucky-draw countdown and result; see "Event mode" above). Every page linked from the nav and footer is built.
