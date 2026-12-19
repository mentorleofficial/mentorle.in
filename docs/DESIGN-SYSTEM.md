# Mentorle design system

The single source of truth for how pages on mentorle.in look, move and scale. Every value here was **measured from the Figma export** (`../mentorle-context/mentorle.in/figma/homepage/homepage.png`, a 1440px frame exported at 2×) and is already implemented in code. When building a new page, reuse these values and components before inventing new ones. If a new Figma page needs something that isn't here, add it to this file in the same change.

- Code tokens live in `src/app/globals.css` (`@theme`). This doc explains how to use them.
- Font: **Manrope** everywhere. It's loaded once in `src/app/layout.tsx` via `next/font/google` and exposed as Tailwind's `font-sans`. Never add another font.

---

## 1. Units and scaling

- **Use `rem` for every size** (text, spacing, widths, heights). Convert Figma px ÷ 16: `130px → 8.125rem`, `37px → 2.3125rem`. Don't write `px` in Tailwind arbitrary values. The only exceptions are 1px hairline borders (`border`) and blur radii (`backdrop-blur-[6px]`), which shouldn't scale.
- **The layout scales above 1440px.** The root font-size is 16px up to 1440px wide, then grows smoothly to a 24px cap (`clamp(16px, 0.5vw + 8.8px, 24px)` in `globals.css`). Because everything is rem-based, the whole page scales proportionally on MacBooks (1512–1728 CSS px) and large monitors. Anything written in px won't scale and will look small there.
- **Breakpoints** are Tailwind defaults: `sm` 640, `md` 768, `lg` 1024, `xl` 1280. The Figma frame is desktop-only at 1440, so mobile and tablet layouts are derived (see §7).
- When checking a MacBook in DevTools, use **1512×982 at DPR 2**, not 3024×1964 (that's device pixels).

## 2. Colour tokens

| Token (Tailwind) | Hex | Use |
|---|---|---|
| `brand` | `#E8501B` | Primary CTAs (`See All Events…`, `Find Your Mentor`, `See Plus Pricing`), arrow controls, the orange highlight in headings ("Punjab's #1") |
| `brand-dark` | `#B6370A` | Domain marquee band, brand button hover |
| `ink` | `#2B2B2B` | All primary text on light backgrounds, dark sections (How it works, footer) |
| `ink-soft` | `#686868` | Secondary text on light cards: event detail labels, notes, speaker links, bullets |
| `muted` | `#808080` | Stat numbers, "The Hard Way" card, quote marks, pixel icons |
| `subtle` | `#AAAAAA` | Not-yet-revealed words in the scroll-reveal paragraph |
| `surface` | `#F3F3F3` | Grey section backgrounds, partner strip, dot colour |
| `line` | `#D5D5D5` | Card borders, stat dividers |
| `success` | `#2FAA2F` | Check icons ("The Mentorle Way") |
| `badge` | `#00FF00` | The star in mentor experience badges |
| — | `#CBCBCB` | Mentorle Plus benefit card borders (only place it's used) |

Secondary text on light backgrounds uses `text-ink/85`. On dark backgrounds use `text-white/90` for body, `text-white/75` for footer links, and `border-white/15` for dividers.

## 3. Typography

All Manrope. Weights: **400** (body, eyebrows, buttons), **500 `font-medium`** (all headings and titles), **700** only for the bold part of the mentor badge. Letter-spacing is **normal** unless listed below. The design doesn't use tight tracking on titles.

| Role | Mobile | Desktop (md/lg+) | Weight | Extras | Example |
|---|---|---|---|---|---|
| Hero / banner headline | `text-[2.125rem]` (34) | `md:text-5xl` (48) | 500 | `leading-[1.18]`, `tracking-[-0.01em]` | "Fast-track your growth with Industry Insiders" |
| Section eyebrow | `text-xl` (20) | `md:text-2xl` (24) | 400 | `tracking-[-0.02em]` | "Live Gatherings" |
| Section title | `text-[1.625rem]` (26) | `md:text-[2rem]` (32) | 500 | `leading-tight` | "Upcoming Events & Summits" |
| Statement paragraph | `text-2xl` (24) | `md:text-[2rem]` (32) | 500 | `leading-[1.45]` | "Mentorle connects you with…" |
| Stat number | `text-[clamp(3.5rem,8.3vw,7.5rem)]` (~120 at 1440) | — | 500 | `tracking-[-0.02em]`, `text-muted`, `tabular-nums` | "1,200+" |
| Card title (large) | `text-xl` (20) | `lg:text-2xl` (24) | 500 | — | "Arjun Malhotra", "The Hard Way", "2 Free Sessions" |
| Accordion title (dark) | `text-2xl` | `md:text-[1.75rem]` → `lg:text-[2rem]` | 500 | — | "Find Your Insider" |
| Quote text | `text-base`/`text-lg` | `lg:text-xl` (20) | 400 | `leading-[1.35]` | Testimonials |
| Body / descriptions | `text-base` (16) | `text-base` | 400 | `leading-snug` | Section descriptions, card copy |
| Small / meta | `text-sm` (14) | `lg:text-base` where roles need it | 400 | — | Mentor role, badge, buttons |
| Nav links | `text-[0.9375rem]` (15) | — | 400 | — | Header nav |
| Footer column heading | `text-xl` | — | 500 | — | "Platform" |
| Footer links | `text-lg` | `md:text-xl` | 400 | `text-white/75` | "Find a Mentor" |
| Footer legal rows | `text-base` | `md:text-lg` → `xl:text-xl` | 400/500 | — | Company, CIN, grievance, © |

## 4. Layout and spacing

**Container.** Always wrap content in the `container-page` utility. It's a max content width of `83.75rem` (1340px) plus the side gutter, centred. Gutter is `--gutter`: **1rem** (<768), **2rem** (≥768), **3.125rem** (≥1280, = the Figma's 50px). Full-bleed elements (hero, marquee strip, stat row, carousels) sit outside the container. Use `var(--gutter)` when something must align with the container edge.

**Section rhythm.**

| What | Value |
|---|---|
| Section vertical padding | `py-16 md:py-24 lg:py-[8.125rem]` (64 / 96 / **130px**) |
| Section header → content | `mt-12 md:mt-16` (48 / 64) — carousels use `md:mt-20 lg:mt-[6.25rem]` (100) |
| Grid gap between cards | `gap-5` (**20px**) |
| Content → bottom CTA | `mt-12 md:mt-16` |
| Hero height | `h-svh`, `min-h-[37.5rem]`, `md:min-h-[45rem]`, `md:max-h-[50rem]` (800) |
| Partner strip | `mt-5` below hero, height `4.5rem` (72) |

**Section backgrounds alternate** between `bg-dots` (white with a 1.5rem/24px dot grid in `surface`) and `bg-surface` (flat grey). Dark sections use `bg-ink`. Homepage order for reference: dots → dots → surface → dots → (image banner) → dots → ink → dots → surface → dots → footer (ink).

**Grids.** The desktop grid is 3 columns of `27.0625rem` (433px) with 20px gaps (433×3 + 40 = 1340). Two-up layouts are `md:grid-cols-2`. Section headers use `md:grid-cols-[1fr_minmax(0,22rem)] lg:grid-cols-[1fr_25.625rem]`: the right column (description + optional CTA) starts at x=980 in the Figma.

**Cards.**
- Square corners. **No border radius** anywhere except the mentor experience and tier badges (`rounded-[0.4rem]`).
- 1px `border-line` on white (`bg-white`), or `border-[#cbcbcb]` on grey sections.
- Padding: `p-5 lg:p-6` for quote/benefit cards, `p-6 md:px-8 md:py-9` for comparison cards, `p-3` for image+text bento cards (image inset 12px).
- Image aspect ratios from the design: mentor photo `433/377`, bento image `433/336`, bento tile `433/360`, success-story photo `299/353`, events carousel card `57.375rem × 33.25rem` (918×532, inactive 486 tall).

**Buttons** (`ButtonLink` / `buttonClasses` in `src/components/ui/ButtonLink.tsx`): height `2.3125rem` (37), `px-[1.125rem]`, `text-sm`, weight 400, square, 1px border.

| Variant | Look | Used for |
|---|---|---|
| `brand` | Orange fill, white text | Primary CTA on light backgrounds |
| `light` | White fill, ink text | Primary CTA on photos/dark ("Explore Mentorle Plus", "I'm new here ?") |
| `ghost` | `bg-black/20`, white text, `border-white/30` | Secondary CTA on photos ("Find a Mentor", "Login") |
| `dark` | Ink fill | Available; not yet used on the homepage |

Pairs on photos are always `ghost` + `light`, 8px apart (`gap-2`), centred.

## 5. Reusable components

| Component | File | Notes |
|---|---|---|
| `SiteHeader` | `components/layout/SiteHeader.tsx` | Frosted bar over the hero: `bg-black/20` + `backdrop-blur-[6px]` (tuned to match Figma — don't increase). Three layouts: from the custom `nav` breakpoint (`--breakpoint-nav`, 1400px) the design's, with account controls left, the logo centred and the six links (Mentors, Events, Student Offers, Books, Become a Mentor, Pricing since 2026-12-08) right, `gap-4` apart (they need ~1400px to clear the centred logo: ≈30px at 1400, ≈50px from 1440). From `nav-compact` (1024px) to 1400px the logo moves left (40px tall), the links follow (`gap-3.5`) and the account controls go right, with their dropdowns opening leftwards (≥22px between the three groups at 1024). Below 1024px, the menu button. Use `nav:` / `nav-compact:` (not `xl:`/`lg:`) for anything that switches with the header. Community is in the footer only. Event mode's "Lucky draw" link sits on the left with the account controls on desktop, in the menu below `nav`. |
| `SiteFooter` | `components/layout/SiteFooter.tsx` | Identical on every Figma page. Includes the **legally required Grievance Officer block** — never remove. At ≥1440px (`min-[90rem]:`): columns start at x=50 / 647 / 865 / 1130; between `xl` and 1440 the columns size to their content so nothing overflows (`grid-cols-[37.3125rem_1fr]`, then `[13.625rem_16.5625rem_1fr]`); top band 131px above / 53px below; legal band 48px padding; copyright band 47px. Measured on the Find a Mentor export. |
| `SectionHeader` | `components/ui/SectionHeader.tsx` | Eyebrow + title (left), description + optional `action` (right). Use for every section intro. Titles honour line breaks from the data (`whitespace-pre-line`). `aside` sets the right column from lg: `default` 410px, `wide` 433px, `narrow` 261px. |
| `ButtonLink` / `buttonClasses` | `components/ui/ButtonLink.tsx` | All CTAs. Pass `external` for off-site links. |
| `ArrowControls` | `components/ui/ArrowControls.tsx` | Orange prev/next pair. `size="sm"` (41px) in small frames, `md` (69×66) for carousels. The left arrow is drawn faded by design. |
| `ProgressiveBlur` | `components/ui/ProgressiveBlur.tsx` | Frosted bottom fade for text over photos (events cards). See the gotcha in §8. |
| `ScrollRevealText` | `components/ui/ScrollRevealText.tsx` | Large paragraph whose words turn from grey to ink on scroll. |
| `CountUp` | `components/motion/CountUp.tsx` | Animated numbers (0 → target), used only for the homepage stats (the pricing page shows static prices, per the product owner) with `prefix` (e.g. `₹`), `suffix`, `decimals`, and `as` (`dd` default, `p`, `span`). Screen readers get the final value through visually hidden text. |
| `MentorCard` | `components/mentors/MentorCard.tsx` | Photo + rounded experience badge + name/role. Takes a `Mentor` (`src/data/mentors.ts`, built from `list_public_mentors` in `src/lib/mentors/queries.ts`), an optional `href` (default `/mentors`), an optional `action` (rendered 18px under the role and layered above the card's stretched link so it stays clickable) and `bordered` (1px `border-line` on the info box, used on `bg-dots` sections). No photo → initials (72px, 96px from `lg`) on `bg-ink`. The badge truncates long expertise text; the role line hides when empty. A mentor with a tier (`tierName`, set by admins on the platform) gets a "<Tier> mentor" label top-left on the photo, in the same frosted style as the experience badge (no star). Used on Home, Find a Mentor and Speaker Hub. |
| `HeroSlideshow` | `components/home/HeroSlideshow.tsx` | Homepage hero background slideshow (GSAP). Backgrounds are blurred (`blur-[0.625rem]` on a `data-hero-blur` wrapper, oversized so soft edges fall outside); the card's thumbnails are sharp. Every `hero.autoplayMs` (2.1s, counted after each transition ends) the next image expands out of the bottom-right card to fill the hero, blurring as it grows (clip-path from the card's box, image settling from 1.12 scale), while the old image recedes (scale 1.08, brightness 0.55) and the card's preview slides left. The left arrow reverses it (the image shrinks back into the card and sharpens). Below md the image wipes in from the right; reduced motion fades. Hover/focus on the card pauses. Card `thumb` files are separate so they never share a URL with the full-screen (LCP) slide. Hero copy: 48px title with a line break from the data (`whitespace-pre-line`), 15px subtitle at `white/85`. |
| `PageHero` | `components/ui/PageHero.tsx` | Hero for inner pages: full-bleed photo, 48px title, optional 14px subtitle (`text-white/85`, max width 28rem), `ghost` + `light` CTA pair. 720px tall on desktop (`md:h-[45rem]`), text block starts 112px down. `overlayOpacity` defaults to 0 (the hero images ship pre-darkened). Per-design knobs: `subtitleSize` (`sm` 14px on Find a Mentor, `base` 16px on Mentorle Plus) and `contentOffset` (text block top, default `md:pt-[7rem]`; Mentorle Plus and Speaker Hub use `md:pt-[3.75rem]`). Title max width 50rem. |
| `PlusBenefits` | `components/home/PlusBenefits.tsx` | Three Plus benefit cards (264px tall at desktop) under a `SectionHeader`. Props: `eyebrow`, `title`, `description`, `action` (pass `null` for no CTA, which also widens the header→cards gap to 76px). Section padding 130 top / 163 bottom. Used on Home and Mentorle Plus. |
| `PlanCard` / `PricingPlans` | `components/pricing/` | Pricing cards; see the pricing pattern below. `PricingPlans` takes an optional `header` (a `SectionHeader` above the cards), `className` for padding and `background` (`dots` on the pricing page, `surface` on the homepage). On grey, `PlanCard onSurface` drops the white fill and uses `#cbcbcb` borders (the featured card keeps its brand border). |
| `IconCard` / `IconCardSection` | `components/ui/IconCard.tsx`, `components/ui/IconCardSection.tsx` | Pixel-icon card (icon top, title + description pinned to the bottom). Icons keep their own size (1px = 1 design px; 80% below lg), vertically centred in a 69px slot, so short icons aren't stretched. `IconCardSection` = `SectionHeader` + a 3- or 4-column grid; props `background` (surface / ink / dots), `action` (button under the description), `padding`, `headerAside`. Used on Become a Mentor, the homepage ("What would you like help with?") and Events ("How it works"). Plus benefits use their own copy of this layout. |
`. Used by `IconCardSection` on Become a Mentor; Plus benefits use their own copy of this layout. |
| `SectionHeader` `tone` | `components/ui/SectionHeader.tsx` | `tone="dark"` for headers on `bg-ink` sections (white title, `white/90` description). |
| `HowItWorks` | `components/home/HowItWorks.tsx` | Dark pixel-icon accordion. Props `steps` and `ariaLabel` (defaults: homepage steps). Also used on Become a Mentor for badges / privacy / ranking. Autoplays: the open point's line is a progress bar across the full row width (faint `white/15` track, `white/80` fill) that fills over `autoplayMs` (default 2.5s), then the next point opens, wrapping. It pauses while a mouse hovers the section, while it's off-screen, and on keyboard focus inside it (`:focus-visible` only, so a mouse click doesn't leave it paused once the pointer leaves); clicking a point switches and restarts the bar. No autoplay with reduced motion. |
| `MentorBanner` | `components/home/MentorBanner.tsx` | Full-bleed blurred-photo banner with title + ghost/light CTAs. Props `title`, `primaryCta`, `secondaryCta` (each may be `external`). Same height everywhere (`min-h-[26.25rem] md:min-h-[34.6875rem]`, per the product owner). Homepage default; Become a Mentor uses it as its closing banner. |
| `MentorDirectory` | `components/mentors/MentorDirectory.tsx` | Filter tabs + search + mentor grid + empty state. See the filter-bar pattern below. |
| `MaskIcon` | `components/ui/MaskIcon.tsx` | Paints a single-colour SVG with `currentColor` via CSS mask, so one icon file works on light and dark backgrounds. |
| `useCarouselLoop` | `components/home/useCarouselLoop.ts` | Clones slides so carousels can loop seamlessly (see §6). |
| `CenteredCarousel` | `components/ui/CenteredCarousel.tsx` | The centred looping carousel (active card wide, neighbours shorter and peeking at the edges, arrows, swipe, keys, autoplay). Props `items`, `label`, `slideTitle`, `renderSlide(item, { isActive })`, `trackClassName`, `slideClassName(isActive)`, `minSlides`. `GatheringsCarousel` and the mentor profile's Featured programs use it. |

**Filter bar pattern** (Find a Mentor; reuse for any filterable list such as events or speakers):
- Tabs and inputs share the button height `2.3125rem` (37px), `text-sm` and square corners, with a `border-[#dadada]` hairline on `bg-surface`.
- Active tab is `bg-ink text-white`; inactive tabs are transparent with ink text and a 1rem icon. Tabs sit 12px apart (`gap-3`).
- Dropdown filters use `FilterDropdown` (`components/ui/FilterDropdown.tsx`), never a native `<select>` (its open list can't be themed). The button matches the tabs (label + 14px chevron that flips when open; `bg-ink text-white` once a value is chosen, showing that value). The list is a square white panel (`border-ink/15`, soft shadow, 6px below the button), rows `px-4 py-2.5 text-sm`, hovered/keyboard row `bg-surface`, the chosen row `font-medium` with an orange check. First row clears the filter ("Any experience"). It opens leftwards near the right edge; keyboard: arrows, Home/End, Enter/Space, Escape. An "All" tab before the dropdowns is active when none has a value, and clears them. Rows of dropdowns wrap (`flex-wrap`) instead of scrolling, which would clip the open list.
- The search box is `29.5625rem` (473px) wide at `lg`, right-aligned, with a 16px magnifier at left 18px and placeholder text at `ink/70`.
- The bar sits directly under the section top padding (130px); the grid follows `mt-16` (64px) below.
- Below `lg` tab-only rows scroll horizontally (`no-scrollbar`, bleeding to the screen edges); rows with dropdowns wrap. The search box takes a full-width row underneath.
- Filtering announces the result count in a visually hidden `aria-live` region. New results fade and rise in (0.6s, 0.06s stagger). The empty state is a muted line plus a "Clear filters" link.

**Offer card pattern** (`components/offers/OfferCard.tsx`, /offers and the homepage "Student offers", no Figma):
- White card, `border-[#cbcbcb]` on `bg-surface` (`border-line` on `bg-dots`), `p-5 lg:p-6`, equal heights in a row; the grid is `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` (an explicit one-column track on phones, so a long brand name truncates instead of widening the page).
- Top row: a 48px square brand tile (`OfferLogo`: the brand's own logo, fetched from its site by `npm run offers:logos` into `public/offers/logos` as SVG or a 128px WebP, centred on white with a `border-line` hairline and 6px padding; brands without a usable logo get two initials on `bg-ink`), then the 18px brand name and 14px `ink-soft` category, both truncating.
- The offer in 20/22px medium, a 14/16px description at `ink/85`, then pinned to the bottom: tags (24px tall, `text-xs`: "Free" on `#fff0ea` in `brand-dark`, "Discount" on `surface`, and the verification route in a `border-line` outline), and a row with a `dark` "Claim offer ↗" button (fills the row, opens the official page in a new tab) and an outline "Details" button.
- Details opens `SiteDialog`: a 56px tile, brand and category, the offer, tags, "Who can claim" and numbered "How to claim" steps (24px ink squares), then a full-width 48px `brand` Claim button and a 12px note. Orange is kept for the dialog so a page of cards isn't a wall of orange.

**Pagination** (`components/ui/Pagination.tsx`; /offers, 12 cards a page): centred under the grid (40/48px gap). Square 37px buttons like the filter tabs: `border-[#dadada]`, the current page `bg-ink text-white` (`aria-current="page"`), ‹ › arrows faded when disabled. First and last page always show, with the pages around the current one and "…" for gaps. A 14px `ink-soft` line under it ("Showing 13–24 of 101", or "Showing all 9"). Changing page scrolls back to the top of the list (`scrollToElement` from `SmoothScroll`, under the fixed header); changing a filter or the search returns to page 1. The list keeps `?category=` and `?page=` in the URL (replaced, not pushed).

**Dark band with stats** (`components/offers/OffersHero.tsx`): `AccountBand`'s band and type, then a `border-white/15` hairline and a row of numbers (40/56px medium, `tabular-nums`, 14px `white/75` labels under them; three equal columns on phones) with a 14px `white/60` note at the right. For pages without a hero photo that have figures worth showing.

**Numbered steps** (`components/offers/HowToClaim.tsx`): Become a Mentor's numbered format cards, three across on `bg-dots` (white cards, `border-line`).

**Pricing card pattern** (Mentorle Plus; plans come from the database via `src/lib/plans/queries.ts`, managed by admins on the platform):
- **Grid:** the standard 3 × 433px grid. Two plans: 2 columns centred at `max-w-[57rem]`. Below `lg` the cards stack in one centred column (max 34rem).
- **Featured plan:** a 42px `bg-brand` banner ("Most Popular", 15px, 24px left padding) sits on top, and the card gets a `border-brand` border with no top border. Non-featured cards get `lg:pt-[2.625rem]` so all cards start level, and all three stretch to equal height.
- **Card content** (24px padding):
  - title `text-2xl`, tagline `text-base`;
  - price at 84px at 1440 (`xl:text-[clamp(4.5rem,5.85vw,5.25rem)]`, `lg` 52px, mobile 60px), weight 500, `ink` for the featured plan and `muted` for the others, followed by the period in `text-base`;
  - a note line (always reserves 24px so features align across cards);
  - the plan's intro line ("Everything in Free, plus:") as a medium star row, then benefits `text-base`, 10px apart, with a check icon; a `**lead**` in a benefit renders medium weight;
  - a full-width button pinned to the bottom (`brand` for the featured plan, `dark` otherwise): `PlanCta` turns it into sign up / finish profile / checkout / "Your current plan" (muted, with "Valid until …" under it) depending on who's looking.
- **Terms line:** centred `text-base` 48px below the cards, with the key phrase in `font-semibold`.
- **Section:** `bg-dots`, 136px top padding (the banner sits 136px below the hero) and 130px bottom.

**Request tile pattern** (Speaker Hub "Don't see who you need?"): fills a grid cell next to cards (full width on tablet, `md:col-span-2 lg:col-span-1`). Orange gradient (`bg-brand` plus a soft radial highlight, #E8521E → ~#ED8059), centred white text: 32px heading (1.35 line height), 16px body (max 19.75rem), `light` button 24px below. Content sits slightly below centre (`pt-11`).

**Opportunity row pattern** (Events & Summits, `components/events/OpportunityFeed.tsx`): a full-width row card (`border-[#cbcbcb]`, 24px padding, 25px gap between rows) with a `#ea7146` source chip (37px tall) + categories, a 24px title, and a meta line of pixel icons (`OpportunityIcons.tsx`: people, pin, wallet) at 18px. A dark button (min-width 7.5rem) sits right-aligned, stacking under the content on phones. It uses the same filter bar (tabs + search, `aria-live` count, empty state) as Find a Mentor.

**Gatherings carousel with CTAs** (`GatheringsCarousel`): events may carry `date`, `audience` (a non-clickable ghost-style tag) and `cta` (a light button, rendered only on the active slide so hidden slides have no tab stops). When any event has a `cta`, the carousel is taller on phones (26rem active) and the bottom blur covers more of the card.

**Offer list pattern** (Enterprise, `components/enterprise/EnterpriseOffers.tsx`): a two-column list (50/50 below `xl`; `xl:grid-cols-[46.9375rem_1fr]`, i.e. the second column starts at x=800) of audience headings (32px) and offers (20px icon + 24px title + 16px description, max 17.25rem). Every cell draws a hairline divider that runs edge to edge of the viewport; rows are ~181px. Columns stack on phones. A brand CTA sits 64px below.

**PageHero `subtitleWidth`**: overrides the subtitle max width (Events and Enterprise use `max-w-[35rem]` so the subtitle wraps in two lines as designed; both use `contentOffset="md:pt-[6.25rem]"`).

**Feature split rows** (Community, `components/community/FeatureSplit.tsx`): alternating image/text rows from `lg`. The image sits inset 18px in its half (aspect 684/412); the text half (24px eyebrow, 32px title, 16px body, brand button 24px below) is vertically centred with 48px inner padding. A hairline runs down the centre and full width under each row. Below `lg` rows stack (image on top, inset 32px on tablet). Row content is capped at `max-w-[90rem]` and centred so ultra-wide screens keep the design's image/text balance; the hairlines stay edge to edge. Animations: `data-animate="image"` on the photo, `stagger` on the text.

**Dark pillar strip** (Community, `CommunityPillars.tsx`): `bg-ink`, four centred columns (32px title, 16px body at `white/90`, max 16.25rem), 2 columns on tablet, stacked on phones.

**Auth modal** (`components/auth/`, copy in `src/data/auth.ts`): a fixed overlay (`bg-black/45 backdrop-blur-xl`) over the current page with a white, square card (max 551px, 50px top padding, ✕ at top right). Title 32px medium, subtitle 16px, a 330px form column (`formColumn`), 36px fields with a `line` border, a full-width 37px brand button, and a 14px switch link underneath. Login and signup end with `MentorLoginLink`: a 12px `muted` "Are you a mentor?" between `line` hairlines, then a 48px outlined "Login as Mentor" button (form-column width) to the platform's login. `AuthModal` picks the flow (`LoginFlow`, `SignupFlow`, `ForgotPasswordFlow`); each flow renders one `AuthStep` at a time. `AuthStep` fades in (`auth-step-in`) and focuses its first field. The card fades/scales in (`auth-backdrop-in` / `auth-card-in`), traps focus, locks scroll, and closes on Esc, ✕ or an outside click. The card is centred with `m-auto`, so a tall step scrolls inside the overlay on phones.
- **Signed-in visitors:** login, signup and forgot-password never render for someone already signed in (e.g. an event button that links to `/signup`). `AuthDialog` renders nothing and sends them on: to the onboarding modal if their profile isn't finished, otherwise back to the page. Once a form inside the modal has been submitted, signing in is the flow's own doing and the dialog keeps showing.
- **Links between auth screens:** use `AuthLink` (replace navigation inside the modal, full navigation on direct pages, carries `?redirect=`).
- **After a session exists:** call `finish()` from `useAuthModal()`.
- **Routing:** `app/@auth/(.)login`, `(.)signup` and `(.)forgot-password` intercept soft navigations and render into the layout's `auth` slot. `@auth/default.tsx`, `@auth/page.tsx` and `@auth/[...catchAll]` return null; the catch-all is what closes the modal when a flow navigates elsewhere (e.g. to `/onboarding`). `app/login`, `app/signup` and `app/forgot-password` handle direct visits (homepage + modal).
- **Testing:** with `cacheComponents`, closed modals stay in the DOM inside a hidden `<Activity>`, so tests must check visibility, not presence.

**Form primitives** (`components/forms/`), shared by auth and onboarding:
- **`TextField`, `PasswordField` (show/hide), `TextAreaField` (counter).** Label hidden + placeholder inside auth cards (per Figma), visible 14px medium label elsewhere. 12px `brand-dark` errors, 12px `muted` hints.
- **`PhoneField`** (country select showing "IN +91", value `"+91 9876543210"` like the platform).
- **`DateField`** (Day / Month / Year selects; validates when focus leaves the group).
- **`OtpInput`** (one real input drawn as square boxes, so paste and one-time-code autofill work).
- **`Checkbox`** (square, brand when checked).
- **`ChipInput`** (tags as `bg-ink` chips, suggestions as outlined pills).
- **`FormAlert`** (error: brand outline on `brand/5`; info: `bg-surface`).
- **`SubmitButton`** (full-width brand, spinner when loading).
- **`outlineButtonClasses`** (ink outline on white, for secondary actions).

Form state uses `useZodForm` (`src/lib/forms/`). Errors show after blur or submit; server errors stay until the field changes. Schemas live in `src/lib/auth/schema.ts`, ported from the platform.

**Onboarding steps** (`components/onboarding/OnboardingFlow.tsx`): the 6-step wizard runs **inside the auth modal**, so signup → verify → You're in! → onboarding is one continuous card.
- **Routes:** `/onboarding` is intercepted like `/login` (`@auth/(.)onboarding`); a direct visit opens it over the homepage.
- **Progress:** a 4px brand bar along the card's top edge (on `surface`), with a 12px uppercase "Step x of 6" above the usual 32px title + subtitle.
- **Fields:** they span the full card width, with visible labels (unlike the login/signup placeholders) because they need "(optional)" and counters.
- **Footer:** Back (outline) + Continue (brand, fills the row), with a "Save & exit" text link below; it saves a draft and closes. ✕, Esc and an outside click also save what was typed (the wizard saves in its effect cleanup, which runs whenever the modal closes or Next hides it).
- **Review step:** stacked label + Edit, value rows.
- **Reopening:** gets a fresh flow. `AuthDialog` re-keys the flow when the hidden `<Activity>` cleans up, so no stale state survives; drafts come back from the saved profile.

**Signed-in header** (`components/layout/AccountMenu.tsx`, state from `useAuth()` in `src/lib/auth/AuthProvider.tsx`, which wraps the layout):
- **Desktop:** the left buttons become a square brand avatar (initials or photo) + first name + chevron, opening a white menu (email, then Complete your profile / Find a mentor, My sessions, Account, then Log out), with the notification bell beside it.
- **Mobile:** the menu panel shows the same items.
- **First render:** the static HTML can't know who is signed in, so the account area stays transparent (`opacity-0`) until the session is read after hydration, then fades in. Signed-in users never see Login flash before their avatar.

**Notification bell** (`components/layout/NotificationBell.tsx`, data in `src/lib/notifications/store.ts`, copy in `src/data/notifications.ts`): a 40px white line-icon button. Unread count in a square `bg-brand` badge (18px, 10px semibold, "9+" above 9) at its top right. The panel is the account menu's white card (shadow, `auth-step-in`): 16px "Notifications" + "Mark all as read", then rows split by `line` hairlines. Each row has a 20px kind icon (brand when unread, `muted` when read), a 14px title (medium when unread, with a 6px square brand dot), a 13px `ink-soft` message (3 lines), a 12px `muted` relative time and a ✕ that shows on hover from md. Unread rows are tinted `brand/[0.04]`. A "View my sessions →" row closes it. Desktop: 368px under the bell. Phones: the full width of the header bar. The list scrolls inside (`data-lenis-prevent`). One shared store serves both bells (one request, one realtime channel).

**Account pages** (`/sessions`, `/account`; `components/account/`, `components/sessions/`; no Figma):
- **Header:** `AccountBand`, the legal pages' dark band (14px uppercase eyebrow, 34 → 48px title, 16/18px subtitle). Content sits on `bg-surface`, `py-14 md:py-20 lg:py-24`.
- **States:** `AccountGate` shows a spinner while the session is read, then a bordered white `AccountNotice` (20/24px title, 16px `ink-soft` body, brand + outline buttons) when signed out or when the profile isn't finished. Loaded content fades in with `auth-step-in`, not `data-animate` (it appears after hydration).
- **Session card** (`SessionCard`): white, `border-[#cbcbcb]` (`border-ink` for the next session), `p-5 md:p-7`. From md a 5.5rem date block (12px uppercase weekday, 40px day, 14px month) with a hairline on its right; from lg the actions sit in a 13.5rem column (brand Join, then outlined calendar and copy buttons, `border-[#dadada]`). Status chips are 28px: Booked `bg-[#fff0ea]` brand, others `bg-surface`. The brand 12px uppercase "Next session" / "Happening now" label sits beside the chip. The mentee's note has a 2px `line` left rule. **Event day card** (`EventDayCard`): a registered event's day in the Upcoming list, in the session card's layout, with a brand "Event · Day 2 of 3" chip, the event title (linked), the day title and time, and Join (that day's link) / Add to Google Calendar / View event. **Invitation card** (`/invites`, `components/invites/MyInvites.tsx`): the session card's border and padding (`border-ink` while not yet booked), the status chip (Invited in brand, Booked in surface) with a 12px uppercase "Invited 10 Dec", the offering title, "from <mentor>, <role>" with a 28px avatar, the description, then the mentor profile's Duration / Price list, and a 44px brand Book a Session beside an outlined View mentor (or View my sessions once booked). A **group invitation** swaps Duration for "Group · 4 × 30 min", adds a Starts column (first upcoming date), prices "₹X for the upcoming sessions" and books with "See dates & join"; once joined the chip reads Joined and only View my sessions remains. **Banner** (My sessions, open invitations): white, `border-ink`, `px-5 py-4 md:px-7`, a 16px line of text and a brand button, above the tabs.
- **Tabs:** the filter-bar tabs (37px, `border-[#dadada]`, active `bg-ink text-white`) with a 12px count inside.
- **Settings cards:** white, `border-[#cbcbcb]`, `p-5 md:p-8`, a 20/24px title and a 14px `ink-soft` note, then fields 20px apart (the auth form primitives with visible labels; two per row from sm where short). A section list on the left from lg (the legal pages' "On this page" list).
- **Save bar:** appears once a profile field changes (fades in) and stays pinned to the bottom of the screen on `bg-surface` with a `#cbcbcb` top hairline until saved or discarded: status text left ("You have unsaved changes", then "Changes saved" for 4s), Discard (outline) and a brand Save button. Cards that save on their own (Resume, Password) have their own buttons; Resume sits right after the Profile card, inside the profile form, so the bar always ends the profile section. Session lists use the full container width.
- **Rating dialog** (`RateSessionDialog`, in `SiteDialog`): the onboarding progress bar on the card's top edge, a 12px uppercase "Question x of 6", the dialog title, then a brand 12px uppercase question label over an 18px medium question. Options are full-width 1px `#dadada` rows with brand stars (selected `bg-ink text-white`); star questions are five 40px brand stars. Back (outline) + Next (brand, disabled until answered). The last step shows the overall rating in a `surface` box and a comment field.
- **Stars** (`Stars`, `StarIcon`): brand fill, `line` for empty stars.
- **Feedback on a session card:** a 2px left rule (`brand/40` for the mentee's rating, `line` for the mentor's feedback) with a 12px label + small stars, then 14px text.
- **Action items:** white cards (`border-[#cbcbcb]`, `border-line` once done) with a 20px square checkbox (brand when done), an 18px medium title (struck through when done), 14px description, 12px meta (due date, `brand-dark` when overdue, and the session it came from), files as 1px `#dadada` chips, and "+ Attach a file" as a text button. Grouped under 14px "To do · n" / "Done · n" headings.
- **Resume card:** the file on a `surface` box with `line` border (file icon, 12px "Current resume", 14px name) and View ↗ / Replace (outline) / Remove (text) actions; empty state is a dark "Upload resume" button with a note.

**Booking dialog** (`components/booking/`, copy in `src/data/booking.ts`; no Figma): `SiteDialog` (`components/ui/SiteDialog.tsx`, also used by the rating dialog), the auth dialogs' overlay and card (same backdrop, close button, focus trap, Escape, scroll lock) in a portal. The pick step widens the card to `max-w-[46rem]`; confirm and done use the auth width.
- **Calendar:** Monday-first 7-column grid of 40px-tall day cells. Open days: `border-ink/25`, medium weight, hover `border-ink`; selected `bg-ink text-white`; closed days `text-ink/30`. Month name + 36px square arrow buttons (`border-[#dadada]`). "All times are in IST" in 12px `ink-soft`.
- **Times:** 37px buttons like the filter tabs (`border-[#dadada]`, selected `bg-ink text-white`), a column beside the calendar from `md`, two per row on phones.
- **Summary box:** `bg-surface` + `border-line`, 14px `ink-soft` labels over 16px values (as on the legal pages). Rules as the event pages' square-bullet list at 14px `ink-soft`.
- Primary actions are the auth `SubmitButton` (brand, full width of the 330px column). Session cards that can't be booked show a muted bordered note instead of the brand button.
- **Course picker** (an offering with several sessions): "Pick 4 session times"; times toggle on and off, a picked time is selected (`bg-ink`), and times that overlap a pick (or all of them once every session is picked) are disabled. Days with a pick get a 4px square dot under the number (brand, white on the selected day). Under the calendar a hairline, "Your sessions: 2 of 4 picked", and the picks in date order as 37px bordered chips with a ✕. Continue unlocks when every session has a time. Confirm and done list "Session 1 of 4" rows in the summary box; one meeting link covers every session.
- **Group mode** (an offering with fixed dates): no picker; the dialog opens on confirm, titled "Join the group" with a 16px intro line, the dates as "Session i of N" rows, and a `bg-[#fff0ea]` `brand-dark` note when one of them clashes with the mentee's other sessions (that row gets a 14px `brand-dark` "Clashes with your other session" and the button is disabled). No back link. While the dates load (or when none are left / already joined) a centred title with a one-line status.

**Live offering check** (booking dialog): on opening, the dialog re-reads the offering from the database together with the open times (the profile behind may be cached). A changed price shows a `bg-[#fff0ea]` `brand-dark` 14px note with a `line` border above the calendar and the summary ("The price of this session has changed. It's now ₹X.") and the dialog uses the new price; an offering that was paused or deleted shows "Session not available" with a brand "Back to the profile" button.

**Paid booking** (booking dialog confirm step): the summary box gains a hairline-separated price block, Price (struck through when discounted), "<Plan> price (n% off)" with the saving, and a 16px medium "You pay" total. When a free session is available, a "How would you like to book?" pair of 37px choice buttons (`border-[#dadada]`, selected `bg-ink text-white`) sits above the note field. The button reads "Pay ₹X & book" with a 12px `ink-soft` Cashfree note under it.

**Payment status** (`/payments/status`): the account pages' band, then an `AccountNotice` per outcome (booked, registered, welcome to the plan, failed, refund due) with brand + outline actions; while confirming, the spinner line, then a 14px note if it takes over 20s.

**Account → Your plan** (`components/account/PlanCard.tsx`): a settings card with the plan on a `surface` box (18px name, 14px `ink-soft` facts, Renew / See plans button on the right) and a hairline list of payments (item + date left; status and amount right, refunds due in `brand-dark`).

**Dialogs on short screens** (auth, onboarding, booking): every step should fit without scrolling on a 1080p display (about 950px of browser viewport, 740px at 125% Windows scaling).
- Below 1000px of viewport height (`[@media(max-height:1000px)]`) the overlay padding drops to `py-3`, the card to `pt-10 pb-6` (`md:pb-7`) and form gaps by one step (onboarding `mt-5 gap-4`, booking `mt-4 gap-6`). Taller screens keep the full spacing.
- **`StickyActions`** (`components/ui/StickyActions.tsx`) wraps a step's action row. When a step is still taller than the screen (phones, the onboarding review), the row stays pinned to the bottom of the scrolling overlay on white, with a hairline above that shows only while it's pinned.
- The onboarding review lists short answers two per row from `sm` and long ones (bio, goals) at full width after them, clamped to 3 lines. Step 5 puts GitHub and Portfolio side by side under a full-width LinkedIn.

`/privacy`, `/terms`, `/mentor-terms`, `/cancellation-and-refund-policy`, `/community-guidelines`; `components/legal/LegalPage.tsx`, one file per document in `src/data/legal/`; no Figma):
- **Header:** a `bg-ink` band (the event hero without a photo): 14px uppercase "LEGAL" at `white/75`, the hero headline scale (34 → 48px), an 16/18px subtitle at `white/90`, and "Effective <date>" at 14px. Same top padding as the event hero so it clears the header.
- **Body:** `bg-white`, `container-page`. From `lg` a 15rem sticky "On this page" list (left hairline, links turn their left border `brand` on hover) beside a `max-w-[48rem]` text column; below `lg` one column, no list.
- **Facts box:** `bg-surface` + `border-line`, 2 columns from `sm` (long values span both): 14px `ink-soft` label over a 16px `ink` value.
- **Sections:** separated by a top hairline (`border-line`, 36–40px above the heading). Heading at the card-title scale (20 → 24px, 500). Body 16px, line height 1.8125, `text-ink/85`. A short "Label:" at the start of a paragraph or list item is set `font-medium text-ink`. Lists use the event pages' 4px square `ink-soft` bullets.
- **Tables:** from `md` a bordered table (`border-line`, `bg-surface` header, 15px text, first column medium); on phones each row is a bordered card with the column names as 14px labels.
- **Blocks:** a section's content is an ordered list of blocks: paragraphs, square-bullet lists, numbered lists (medium `ink` numbers, right-aligned in a 20px column), 18px medium sub-headings ("A. Personal and Account Information") and tables. Subtitle, dates, facts box and closing are optional; "Last updated" shows only when it differs from "Effective".
- **Cross-links:** mentions of another policy ("Privacy Policy", "Community Guidelines", "Cancellation and Refund Policy"…, `LEGAL_PAGES` in `src/data/legal/shared.ts`), support@ addresses and https://mentorle.in become medium underlined links; a document's mentions of itself stay plain.
- Ends with bold closing lines ("Mentorle – Right Connections. Real Opportunities.") and the copyright line (14px `ink-soft`).

**Policy note at checkout** (`components/payments/PolicyNote.tsx`, copy `policyNoteCopy` in `src/data/payments.ts`): "By paying, you agree to our Terms & Conditions and Cancellation and Refund Policy." in the checkout's 12px `ink-soft` note line (book checkout, paid session, paid event) and the pricing terms line ("By buying a pass, …"), links underlined and opening in a new tab.

**Event detail** (`/events/<slug>`, `components/event-detail/`, types and copy in `src/data/event-details.ts`, rows from `events_programs` via `src/lib/events/queries.ts`):
- **Hero (`EventHero`):** left-aligned, 520px tall on desktop, no overlay (the exported background is already blurred and dark). It holds a 15px breadcrumb with a back arrow, then a 36px status chip (`bg-[#fff0ea]`, brand text, check icon when completed) with the event kind beside it. Below those come the 48px title, a 20px subtitle and a 16px "Hosted by" line at `white/85`.
- **Layout:** a 2-column grid (`minmax(0,1fr)` + 25.875rem at xl, 22rem at lg, 40px gap, 72px between rows) on `bg-dots`. Row 1 is the cover + "Event details" card; row 2 is the content + speaker/highlights stack (28px gap). Below lg everything stacks in that order.
- **Cover slot:** the event's banner (`EventBanner`) when it has one: full column width, natural shape, `max-h-[40rem]` with `object-contain` on `bg-ink`, unoptimized (any host). Otherwise **`EventCover`**, generated from data, not an image. `bg-ink`, 40px padding, at least 448px tall. Top row: "MENTORLE" (16px semibold) and the host (14px `white/80`). Then a 48 × 3 brand rule, the title in caps (46px, line height 52px, max 28rem), an 18px subtitle at `white/80`, and a bottom row with the journey icons (`/event-detail/vector-*.svg` + `arrow.svg`) and the date/time (14px, right-aligned).
- **"Event details" card:** `bg-surface`, `border-[#cbcbcb]`, 28px padding, 24px title. Each row has a 20px icon, a 14px `ink-soft` label and a 16px value. A divider follows, then the registration action (brand "Register Now", or a disabled `bg-[#e3e3e3]` "Registration closed" with a lock icon) and a 14px `ink-soft` note.
- **Content:** 32px section headings, 16px body with 29px line height, and a `line` divider. "What You'll Learn" is a check-list on a `surface` panel (60px rows, `#cbcbcb` dividers inset 24px, brand check icons). "Prerequisites" uses 4px `ink-soft` square bullets.
- **Sidebar cards:**
  - **Guest Speaker:** white with a `line` border. A 72px initials avatar on `surface` (or a photo), the 24px name, the 16px role, then a divider and 14px links.
  - **Event Highlights:** a `surface` panel with brand ↗ icons and 16px items at 26px line height.
- **Registration (`RegisterAction`, client):** upcoming events with `registration` set show the event's own button label (brand, 48px). Signed out, it links to `/signup?redirect=/events/<slug>`; with an unfinished profile, to `/onboarding?redirect=…`; signed in and onboarded, it registers in place (spinner "Registering…"). Registered shows a `bg-[#fff0ea]` brand "✓ You're registered" bar and a note with "Cancel registration". The note under the button explains the next step or the deadline. The server render is always the signed-out state; registration state is read from storage with `useSyncExternalStore`, so there's no hydration mismatch.
- **Multi-day events** (`event.days` from the platform's `event_days()`; more than one day): the hero adds "· 3-day event" after the kind; the details card's first row becomes "Dates" with the range ("December 13 – 15, 2026", `formatEventDateRange`), a 14px `ink-soft` line ("3 days · 3 sessions · 6:00 PM – 8:00 PM IST on day 1") and an underlined "See the schedule" link; the generated cover shows the range and "3 days · 3 sessions". **Schedule** (`EventSchedule`, client) leads the main column: the 32px heading, a 16px intro, then rows on a `surface` panel with `#cbcbcb` hairlines like "What You'll Learn". Each row has a date block (12px uppercase weekday, 28px day, 13px month, hairline on its right), a 12px uppercase brand "Day N" with a 24px state chip (Happening now / Today in `bg-[#fff0ea]` brand; Up next / Done on white), the 16px day title and a 14px time. Registered attendees get a Join button per day (brand while the day is live, outlined `#dadada` otherwise); past days are dimmed. The registration box links to the current or next day ("Join day 2 (today)"). Event cards (carousel, opportunity feed) add the day count.
- **Dates:** formatted by `src/lib/dates.ts`, always in IST ("October 13, 2025 · 11:00 AM IST").
- **Route:** prerendered for every slug. The page reads `params` inside `<Suspense>` (Cache Components' instant-navigation rule).

**Gathering card time/date** (`GatheringsCarousel`, `when` in the data): bottom-right of the active card, a clock row and a calendar row (15px, `MaskIcon` of the event-detail icons painted white), right-aligned, 6px apart. Hidden below 640px.

**Opportunity cards** (Events, `OpportunityFeed`): 3 columns at lg, 2 at sm. Photo (aspect 433/311) then a 14px gap of section grey, then a white details block (16px padding) with the source chip, categories, 24px title, details row (18px) and the dark button 20px below, bottom-aligned across a row.

**Partner feature block** (Events, `ProPassPartner`): on `bg-dots`, copy left and illustration right: stacked below lg, two equal columns at lg (tablets in landscape), the design's fixed 645px illustration column from xl. 24px eyebrow, 32px two-line title at 44px line height, 16px description (max 26.25rem), a compact 34px brand button (16px text), three feature points (20px line icon, 17px title, 12px note) and a 12px fine-print line 68px below. The text block sits ~24px below the illustration's centre.

**Numbered format cards** (Become a Mentor, `WaysToMentor`): 4 columns at lg, 2 at sm, on `bg-surface`. Same border and hover as `IconCard`. A 36px medium number and a 20px format label on one row, then the 24px title and 16px description pinned to the bottom (min height 298px at lg).

**FAQ accordion** (Become a Mentor, `MentorFaq`): bordered (`#cbcbcb`) rows 16px apart on `bg-surface`; 20px medium question with a "+" that rotates into "×" when open; 16px answer. One open at a time (the first by default). Opening animates with a `grid-template-rows` transition, no JS measuring.

**Mentor profile** (`/mentors/<slug>`, `components/mentor-details/`, data in `src/data/mentor-details.ts` shaped exactly like the platform's mentor record + offerings; `mentorView` derives display values):
- **Top:** a dark band behind the transparent header (no hero image), then a white two-column hero with the text vertically centred against the card: optional 14px orange uppercase tagline (generated from the first three expertise tags, only when each is ≤ 18 characters), 88px name (`tracking-[-0.04em]`), 22px headline (fallback "Role at Organization"), 15px muted role line, a 56px brand "Book a Session →" button and 56px outlined LinkedIn / Portfolio buttons (each only if its URL exists). Right: a 348px card with the photo (aspect 348/288) or **initials on `bg-ink`** when there's no photo, over a `#f0f0f0` panel with the years (48px) and the organization (13px uppercase).
- **Sections:** separated by full-width `line` hairlines, 76px padding. Each opens with the orange uppercase eyebrow and a 48px title (line breaks from the copy). Body text is 18px muted at 30px line height. Order: About, Sessions (`bg-surface`), Expertise, Experience, banner. No Core Services, no Education.
- **Featured programs** (`FeaturedPrograms.tsx`, courses = offerings with more than one session; section `id="programs"`, on `bg-dots`, before Sessions): the gatherings carousel's card as a dark `bg-ink` **program card**: the gatherings card's grey "Course · 4 sessions" tag top left, then at the bottom the 20/28px white title, 14/16px `white/85` description (max 34rem, 3 lines), 37px `border-white/30` chips ("4 × 60 min", "₹3,196 for the course") and a light "Book the Course →" button; the per-session price (24/28px, "a session" under it) sits bottom right from sm. One course → a single full-width card in the container; two or more → `CenteredCarousel`. Sessions then lists only single sessions (and hides when there are none); the hero button points to `#programs` when the mentor only has courses.
- **Sessions:** every offering as a white `line`-bordered card in 2 columns (an odd last card spans both): 26px title, 16px muted description, Duration and Price (13px label / 16px value), and a brand Book button pinned to the bottom. No offerings → a one-line "hasn't published sessions yet".
- **Experience:** platform `experiences` (company, title, location, YYYY-MM dates formatted "Aug 2025 – Present"), 24px title, 16px company, 18px muted description.
- **Sparse profiles:** every block except the hero and Sessions hides when its data is empty; nothing is invented.
- **Responsive hero:** phones stack the photo card first, then the text. Tablets (md–lg) keep text and card side by side with a 240px card, 52px name, 16px headline and compact 44px buttons (compact until xl) so the three buttons stay on one row; from lg the type grows back to 72px, and to the design's 88px at xl.

**Live page** (`/live`, `components/event/LiveBoard.tsx`, no Figma): one full-height `bg-ink` stage under the header, centred: 14px uppercase eyebrow (brand square, "Lucky draw · Live"), 40/64px event name, then the waiting mark (a brand square with a gift icon and three `border-brand` squares rippling out, `live-ripple`) with a 28/40px "The winner will be revealed soon". Below: a bordered "You're in the draw" chip for entrants, or `brand` + `ghost` Join / Log in buttons. The countdown is a full-screen `bg-ink` overlay with a thin brand progress ring and a huge number that pops on each second (`live-tick`). Results are full-screen: `bg-brand` with square confetti in site colours (`live-confetti`) for the winner, `bg-ink` otherwise; 44/80px title. All motion is off for reduced motion.

**Status screen** (`components/system/StatusScreen.tsx`, 404 and error pages, no Figma): a centred `bg-ink` block: 14px eyebrow with the brand square, 36/48/64px title (`text-balance`), 16/18px `white/80` body (max 34rem), then the actions (brand + ghost; stacked full width up to 20rem on phones, side by side from sm) and an optional row of 14px links. Content height on phones and tablets (padding clears the overlaid header: 128/176px top); from lg it fills the screen, capped at 56rem, with the top padding offset by the header height so the gaps above and below match. `global-error.tsx` renders it inside its own `<html>` with Manrope and `globals.css`, and uses plain `<a>` links.

**Speaker request modal** (`components/speakers/SpeakerRequestFlow.tsx`): a mode of the auth modal (`AuthModal mode="speaker"`, `closeHref` for direct visits) so it shares the card, backdrop, focus trap, step slide-in (`AuthStep`) and the onboarding's top progress bar and `StickyActions`. Fields run the card's full width (not the 330px auth column), with pairs side by side from sm. Other short public flows can join the same modal as a new mode.

**Books** (`/books`, `components/books/`, data shapes and copy in `src/data/books.ts`, no Figma; the wireframe `mentorle-context/Mentorle_Books (1).html` was only a starting point):
- **Hero (`BooksHero`):** the dark band with the usual eyebrow, title and 18px `white/80` intro on the left, and three covers fanned on the right (lg and up; the middle one in front). No hero image.
- **Book card (`BookCard`):** white, `line` border, the `IconCard` hover. A `bg-surface` cover stage of fixed height (15rem, 16rem at lg) with the cover fitted to that height (`BookCover fit="height"`, plain `<img>` with a soft shadow), so every row's covers line up whatever their shape. Below, 24px padding: 14px brand category, 20px title, 14px muted "By <author>", 16px muted blurb, then the price row pinned to the bottom: 20px price, MRP struck through in 14px muted when discounted, the formats in 12px, and a brand "View details ↗". Grid: 1 / 2 (sm) / 3 (lg) / 4 (xl) columns.
- **Catalogue filter bar (`BooksCatalogue`):** the offers page's pattern: search (title, author, blurb, category) with the result count beside it, then category tabs with counts in the admin's order (Admin → Books → Categories). Pages of about 15 sized to fill whole rows (15 at 1 or 3 columns, 16 at 2 or 4), with `Pagination`; category and page in the URL on /books only.
- **Book modal (`BookFlow`):** another mode of the auth modal (`AuthModal mode="book"`, wider: `max-w-[57rem]`), over `/books` (intercepted) or on a direct visit. Steps slide like the auth steps: details (cover left, text right from md; stacked on phones; format choice as radio cards: `line` border, `bg-[#fff0ea]` + brand border when picked), account (signup without date of birth) or log in, the email code, then checkout (paperback address form, server-priced summary, brand "Pay ₹X").
- **My orders (`/orders`, `components/orders/MyOrders.tsx`):** `AccountBand` hero, then one white card per order on `bg-surface`: header row (number · date, status chip), items with a 72px cover and the action (brand "Download e-book" or outlined "Track parcel"), the delivery address, and on the right (below on phones) the total and an "Order updates" timeline with brand square markers.
- **Elsewhere:** the homepage's "Books from our mentors" (three featured cards after Mentor Community; a fourth shows only on the 2-column tablet grid so both rows are full; "View all books") and "Books by <first name>" on mentor profiles (after Sessions, only when the mentor has books) reuse `BookCard`.

**About and Contact** (`/about`, `/contact`, `components/about/`, `components/contact/`, copy in `src/data/about.ts` and `src/data/contact.ts`; no Figma, from wireframes):
- **`SplitRow`** (`components/ui/SplitRow.tsx`): a section title (26 → 32px) on the left and its content on the right, stacked below lg; `stickyTitle` keeps the title in place from lg (`top-32`, clear of the fixed header) while a `data-animate="steps"` list beside it scrolls; from xl the content column starts at x=800 (the Enterprise offer list's split). `Paragraphs` renders its body: 16px relaxed `ink/85`, with an optional 18px `ink` lead. Two rows in one section are separated by a hairline (`border-t border-line`, 64/96px above and below). Lists inside use hairline dividers (`divide-line`, `#cbcbcb` on grey) with an 18/20px medium title and a 16px description.
- **Heroes:** the account/legal dark band (14px uppercase eyebrow, 34 → 48px title). About puts the photo under the title at the container width with a small "→" link below it; Contact splits copy (with underlined email and phone links) and photo into two columns from lg.
- **Team cards:** white, `border-[#cbcbcb]` on grey, photo at the mentor-card ratio (433/377) on top, then 20/24px name, 14/16px `ink-soft` role and a 16px bio. Three across from lg; on tablets one per row with a 15rem photo beside the text.
- **Contact form:** the form primitives with visible labels, two per row from sm (subject and message full width), a `brand` submit button (spinner while sending) with a 14px `ink-soft` note beside it. Sent, the form is replaced by a white `border-line` panel (a 32px `#fff0ea` square with a brand check, 20/24px "Message sent", the reply address, an outline "Send another message"). Errors use the error `FormAlert`. The details column sits beside it from lg behind a `border-line` hairline: 14px medium labels over 16px values, then "Stay Connected" links in `brand-dark` with an arrow that nudges right on hover.
- **Not prefetched:** links to /about and /contact skip prefetch (`NO_PREFETCH` in `src/lib/routes.ts`) so their eager hero photos (each page's LCP) aren't preloaded on every page through the footer.

**`ButtonLink` `outline` variant:** white with an ink border, ink fill on hover. The forms' `outlineButtonClasses` look, for server components (that module is client-only).

**Select field** (`SelectField` in `components/forms/fields.tsx`): a native `<select>` with `inputClasses` (same 48px height, border and focus ring as `TextField`), a 16px chevron on the right and an optional disabled placeholder option ("Choose one") shown in `muted`. Native, so phones get the system picker.

**Pages** follow `hero → content section(s) on bg-surface/bg-dots → footer`. Speaker Hub is `PageHero` + one `bg-dots` section (2 speaker cards + request tile) + footer. Find a Mentor is `PageHero` + one `bg-surface` section + footer. Mentorle Plus is `PageHero` + `PricingPlans` (`bg-dots`) + `PlusBenefits` (`bg-surface`) + footer.

Content lives in typed data files: `src/data/site.ts` (nav, footer, company/legal info, external URLs), `src/data/mentors.ts` (the `Mentor` model, shaped like the future API record, plus domain filters; the homepage's featured mentors come from here too) and `src/data/<page>.ts` (page copy, image paths and sizes). Components never hard-code copy. Placeholder copy gets a one-line comment in the data file and an entry in `docs/SPEC-VS-DESIGN.md`.

**Cookie consent bar** (`components/consent/CookieConsent.tsx`, copy in `src/data/consent.ts`; no Figma): the save-bar look, pinned to the bottom (`z-[90]`: over the header, under dialogs): `bg-surface`, `#cbcbcb` top hairline, 14px body with an underlined Privacy Policy link on the left, outline "No thanks" + brand "Allow analytics" on the right (side by side, each half width, under the text on phones). Fades in with `auth-step-in` after hydration, so returning visitors never see it flash. Only rendered when Google Analytics is configured. The footer's legal row gets a "Cookie preferences" button that reopens it.

**Page metadata and structured data (every new page):** export `metadata = pageMetadata({ title, description, path })` (`src/lib/seo/metadata.ts`), or return `pageMetadata(...)` from `generateMetadata`, never a bare `Metadata` object, so the canonical URL and social preview can't be forgotten. Keep the object in a `page` constant and render `<JsonLd data={pageSchemas("WebPage", page)} />` first in the page (use AboutPage / ContactPage / CollectionPage where they fit, and add the specific schema from `src/lib/seo/schema.ts`). Signed-in and mid-flow pages pass `noindex: true` and go in `PRIVATE_ROUTES` or `NOINDEX_ROUTES` (`src/lib/seo/routes.ts`). One `<h1>` per page; if the design jumps from the hero to card titles, add a `sr-only` h2 for the section.

## 6. Motion system (GSAP + Lenis)

Animations are declared with data attributes and run by `components/motion/ScrollAnimations.tsx` (mounted once in the layout), so page sections can stay server components.

| Attribute | Effect | Use for |
|---|---|---|
| `data-hero="0..n"` | On load: fade up in order of `n` | Above-the-fold hero items (header bar = 0) |
| `data-animate="fade-up"` | Fade + rise when scrolled into view | Single blocks |
| `data-animate="stagger"` | Children fade up one after another | Card grids, section headers (already built into `SectionHeader`) |
| `data-animate="batch"` | Each child fades up as it reaches the screen, a few at a time (`ScrollTrigger.batch`) | Long grids (the 100-card offers list), where one stagger would leave cards far down invisible for seconds |
| `data-animate="image"` | Clip-path reveal + slow zoom-out of the inner image | Standalone photos |
| `data-animate="rise"` | Rise only, no opacity change | Blocks that contain `backdrop-filter` (see §8) |
| `data-animate="words"` | Word colour scrub (set by `ScrollRevealText`) | — |
| `data-parallax="n"` | Scroll-linked vertical drift of ±n% | Full-bleed background images (wrapper must overscan, e.g. `-top-[15%] -bottom-[15%]`) |

Other motion rules:
- **Smooth scrolling** is Lenis (`components/motion/SmoothScroll.tsx`), driven by GSAP's ticker so ScrollTrigger stays in sync. Don't add CSS `scroll-behavior: smooth`.
- **Steady clicks** (`components/motion/steadyClicks.ts`, started by `SmoothScroll`): a click only counts if press and release land on the same element, so on press the Lenis glide stops and any entrance tween running on the pressed element or its parents pauses until just after the click. Without it, links still sliding in (or a page still gliding after the wheel) swallowed clicks. Keep new entrance animations on GSAP tweens so this covers them.
- **Carousels loop** and autoplay (5–6s), pause on hover/focus/touch, and support swipe and arrow keys. Pattern: clone slides with `useCarouselLoop`, stack them in one grid cell, and position each by its offset from the active slide with `gsap.to(x)`. A slide that wraps from one end to the other is `gsap.set` while off-screen. See `GatheringsCarousel.tsx` (centred) and `SuccessStoriesCarousel.tsx` (left-aligned; on wide screens the previous card peeks in on the left).
- **Hover states**: images zoom to `scale-105` over 700ms; cards lift `-translate-y-1` and darken their border; arrow icons nudge 4px. All buttons get `cursor: pointer` globally.
- Durations: entrances 1–1.2s `power3.out`; carousel moves 0.9s `power3.inOut`; hovers 300–700ms.
- **Dialog steps** (auth, onboarding, booking): each step slides in over 380ms (`cubic-bezier(0.22,1,0.36,1)`), from 1.5rem right when moving forward and from the left when going back (keyframes `modal-step-forward` / `modal-step-back`, via `stepEnterClass` in `AuthStep.tsx`; flows call `stepBack()` from the auth dialog context before returning to an earlier step). The card's height glides to the new step with `AnimatedHeight` (`components/ui/AnimatedHeight.tsx`, a CSS height transition driven by a ResizeObserver; changes under 40px, like an error line or a resized textarea, apply instantly). The booking card's width change between steps glides too.
- **Reduced motion** is respected everywhere: GSAP work sits inside `gsap.matchMedia("(prefers-reduced-motion: no-preference)")`, Lenis disables itself, and CSS fallbacks (`motion-reduce:`) show final states.

- **`data-animate="steps"`** (a list beside a sticky title, About → What We Do): from lg each child waits at 20% opacity and comes into full focus, rising 24px, as its top scrolls from 80% to 50% of the viewport (scrubbed, so scrolling back reverses it). Below lg each child fades up once as it arrives. No motion for reduced motion.

## 7. Responsive rules

- Build desktop to the Figma at 1440, then derive tablet and phone:
  - 3-column card grids stay 3 columns from `md` (shrink text one step: `text-xl`/`text-sm`), and stack below `md`.
  - Bento layouts go 2 columns at `md`, the design's 3 columns at `lg`.
  - Section headers stack below `md`.
  - The footer goes side by side only at `xl`.
  - Carousel arrows that overlap card text on desktop move below the cards below `lg`.
- **Verify every page at 375, 768, 1024, 1440, 1728 and 1920** with no horizontal scroll (`scrollWidth === clientWidth`). Flex children containing marquees or long rows need `min-w-0`.

## 8. Gotchas we've already hit

1. **`backdrop-filter` is switched off while any ancestor's opacity, filter, clip-path or mask is animating.** The blur pops in late. Animate the blurred element itself (the header bar has `data-hero` on the bar, not its wrapper), or use `data-animate="rise"` for containers.
2. **Never change React-rendered text from the global animation script.** It caused hydration error #418, React re-rendered the section, and content stayed hidden. Text that animates (counters) gets its own client component (`CountUp`).
3. **`cacheComponents` is on** (Next 16). Don't call `new Date()`/`Date.now()` in server components during prerender; use constants (see `company.copyrightYear`).
4. **Next 16 `<Image>`**: use `preload`, not the deprecated `priority`. Give `sizes` in rem/vw.
5. **Pre-hydration hiding**: an inline script adds `.js-motion` to `<html>`, which hides animated elements until GSAP takes over; GSAP then removes the class. New `data-animate` types must be added to that CSS rule in `globals.css`. That rule also carries a **CSS-only failsafe** (`motion-failsafe`, 2.5s): if the animation JS is slow or never runs (slow device, blocked or failed script), the content reveals itself instead of leaving only the hero image on screen. If the failsafe has already fired, `ScrollAnimations` skips the hero intro so it doesn't flash. Don't remove it.
6. **Hero photo**: the current hero is a 1280×720 frame from the video with both heads at the top edge. It's anchored `md:object-top` so foreheads sit slightly behind the navbar. Don't add dark gradients, vignettes or duplicated blurred copies to work around cropping (all tried and rejected).
7. Raster assets are WebP (run `npm run images`, see the `optimize-assets` skill). Use the pixel sizes the script prints for `width`/`height` in data files.
8. Exported Figma images can have text baked in. Check assets before overlaying real text, and ask for a clean export rather than blurring over it or trying to erase the text (both were tried on the mentor banner and looked wrong).
9. **GSAP must not touch an element before React hydrates it.** Inline styles written early cause a "tree hydrated but some attributes didn't match" error on every page. `ScrollAnimations` waits until every animated element is hydrated (3s fallback); component-level `useGSAP` is already safe because it runs after its own hydration.
10. **Next's LCP warning tracks images by URL.** If the same image appears twice (the logo in the header and footer), *every* copy must be `loading="eager"`, or the lazy copy re-triggers the warning. Use `loading="eager"` for above-the-fold images; `preload` is only for hero backgrounds.
11. **Links to unbuilt pages log 404s in production**, because Next prefetches every visible link. All `Link`s pass `prefetch={prefetchFor(href)}` (`src/lib/routes.ts`); add each new page to `BUILT_ROUTES`.
12. **`loading="eager"` images get a preload hint in `<head>` (React 19).** If an eager image isn't visible within a few seconds (e.g. inactive slides in a carousel thumbnail), the browser logs "preloaded but not used". Use eager only for images on screen at load; an on-screen lazy image still loads immediately. The hints also come along with a prefetched route: an eager image on a page that other pages link to (e.g. the /books hero, prefetched from the header) gets preloaded on every page, so keep those lazy too.
13. **Never gate a one-off animation on a "skip the first run" ref.** In development React runs effects twice on mount, so the second run slips past the flag. That fired Find a Mentor's filter animation on page load, where it fought the scroll fade-in (the cards flashed visible, vanished, then faded in). Compare against the previous values instead (see `MentorDirectory.tsx`).
14. **Client components that read the URL (`usePathname`, `useParams`, `useSearchParams`) must sit inside `<Suspense>` once the app has dynamic routes.** On `/events/[slug]` the pathname is "URL data", and Cache Components errors in dev ("encountered URL data during prerendering"). `ScrollAnimations` in the root layout is wrapped for this; pages read `params` inside `<Suspense>` too.
15. **Never use `once: true` on ScrollTriggers; use `toggleActions: PLAY_ONCE` (exported from `ScrollAnimations.tsx`).** A `once` trigger kills itself, and if that happens while ScrollTrigger is refreshing (animations set up while the page is already scrolled, e.g. during Fast Refresh), the trigger list shrinks mid-loop and GSAP throws "Cannot read properties of undefined (reading 'end')". `PLAY_ONCE` plays once and never reverses, the same visible behaviour.
16. **`useGSAP` doesn't run a callback's returned cleanup when its dependencies change** (only on unmount). A tween created per state (like HowItWorks' progress bar) must kill the previous one at the top of the callback, or old tweens keep running: tapping several points on a touch screen left every line filling and advancing the list.
17. **Modal routes don’t restart page animations.** `ScrollAnimations` re-runs when the page changes, but URLs that open as a modal over the current page (`isModalRoute` in `src/lib/routes.ts`: log in, sign up, onboarding, speaker request, `/books/<slug>`) keep the current page, so the page behind doesn't replay its animations (it looked like a reload). Add new intercepted modal routes to that list.
