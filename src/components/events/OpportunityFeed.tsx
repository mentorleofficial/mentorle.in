"use client";

import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useMemo, useRef, useState } from "react";
import { PeopleIcon, PinIcon, WalletIcon } from "@/components/events/OpportunityIcons";
import { ButtonLink } from "@/components/ui/ButtonLink";
import type { Opportunity, OpportunityFilter, OpportunityType } from "@/data/events";
import { canOptimizeImage } from "@/lib/images";

type OpportunityFeedProps = {
  opportunities: Opportunity[];
  filters: OpportunityFilter[];
  ctaLabels: Record<OpportunityType, string>;
  searchPlaceholder: string;
  emptyState: string;
  // Shown instead of the feed when there's nothing at all.
  noneState: string;
};

const matches = (item: Opportunity, query: string) => {
  if (!query) return true;
  const haystack = [item.title, item.source, item.organiser ?? "", item.location ?? "", item.reward ?? "", ...item.categories].join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((term) => haystack.includes(term));
};

export function OpportunityFeed({ opportunities, filters: allFilters, ctaLabels, searchPlaceholder, emptyState, noneState }: OpportunityFeedProps) {
  const [type, setType] = useState<OpportunityFilter["value"]>("all");
  // Only the types that have something in the feed get a filter.
  const filters = useMemo(() => allFilters.filter((filter) => filter.value === "all" || opportunities.some((item) => item.type === filter.value)), [allFilters, opportunities]);
  const [query, setQuery] = useState("");
  const listRef = useRef<HTMLUListElement>(null);
  const hasFiltered = useRef(false);
  const trimmed = query.trim();

  const results = useMemo(
    () => opportunities.filter((item) => (type === "all" || item.type === type) && matches(item, trimmed)),
    [opportunities, type, trimmed],
  );

  useGSAP(
    () => {
      if (!hasFiltered.current) {
        hasFiltered.current = true;
        return;
      }
      const rows = listRef.current?.children;
      if (!rows?.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(rows, { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out", stagger: 0.05, overwrite: true });
    },
    { dependencies: [type, trimmed], scope: listRef },
  );

  if (opportunities.length === 0) return <p className="mt-12 text-base text-muted md:mt-16">{noneState}</p>;

  return (
    <div>
      <div data-animate="fade-up" className="mt-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div
          role="group"
          aria-label="Filter opportunities by type"
          className="no-scrollbar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] xl:mx-0 xl:px-0"
        >
          {filters.map((filter) => {
            const isActive = filter.value === type;
            return (
              <button
                key={filter.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => setType(filter.value)}
                className={`inline-flex h-[2.3125rem] shrink-0 items-center border px-[1.125rem] text-sm whitespace-nowrap transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                  isActive ? "border-ink bg-ink text-white" : "border-[#cbcbcb] text-ink hover:border-ink"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <label className="relative block w-full xl:w-[27.0625rem]">
          <span className="sr-only">Search opportunities</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="pointer-events-none absolute top-1/2 left-[1.125rem] size-5 -translate-y-1/2 text-ink"
            aria-hidden
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
            className="h-[2.3125rem] w-full border border-[#cbcbcb] bg-transparent pr-4 pl-[2.75rem] text-sm text-ink transition-colors duration-300 placeholder:text-ink/70 hover:border-ink/50 focus:border-ink focus:outline-none"
          />
        </label>
      </div>

      <p className="sr-only" aria-live="polite">
        {results.length === 1 ? "1 opportunity found" : `${results.length} opportunities found`}
      </p>

      {results.length > 0 ? (
        <ul ref={listRef} data-animate="stagger" className="mt-12 grid gap-5 sm:grid-cols-2 md:mt-12 lg:grid-cols-3">
          {results.map((item) => (
            // Photo, a 14px gap of section grey, then the white details block (updated design, 2026-10-22).
            <li key={item.id} className="group flex flex-col gap-3.5">
              <div className="relative aspect-[433/311] overflow-hidden">
                {item.media.kind === "image" ? (
                  <Image
                    src={item.media.src}
                    alt={item.media.alt}
                    fill
                    sizes="(min-width: 1024px) 27rem, (min-width: 640px) 50vw, 100vw"
                    // Banners on the platform's storage are resized; links to other hosts load as they are.
                    unoptimized={!canOptimizeImage(item.media.src)}
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                ) : (
                  <Poster brand={item.media.brand} corner={item.media.corner} title={item.title} />
                )}
              </div>
              <div className="flex flex-1 flex-col items-start bg-white p-4">
                <div className="w-full min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex h-[2.3125rem] items-center bg-[#ea7146] px-[1.1875rem] text-sm text-white">{item.source}</span>
                    <span className="text-sm text-ink md:text-base">{item.categories.join(", ")}</span>
                  </div>
                  <h3 className="mt-4 text-xl font-medium text-ink md:mt-5 md:text-2xl">{item.title}</h3>
                  {(item.organiser || item.location || item.reward) && (
                    <ul className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-base text-ink md:text-lg">
                      {item.organiser && (
                        <li className="flex items-center gap-2">
                          <PeopleIcon />
                          <span className="sr-only">Organiser: </span>
                          {item.organiser}
                        </li>
                      )}
                      {item.location && (
                        <li className="flex items-center gap-2">
                          <PinIcon />
                          <span className="sr-only">Location: </span>
                          {item.location}
                        </li>
                      )}
                      {item.reward && (
                        <li className="flex items-center gap-2">
                          <WalletIcon />
                          <span className="sr-only">Pay or prize: </span>
                          {item.reward}
                        </li>
                      )}
                    </ul>
                  )}
                </div>
                <ButtonLink href={item.url} external={item.external} variant="dark" className="mt-5 min-w-[7.5rem]">
                  {item.cta ?? ctaLabels[item.type]}
                  <span className="sr-only">
                    : {item.title} on {item.source}
                    {item.external ? " (opens in a new tab)" : ""}
                  </span>
                </ButtonLink>
                {item.note && <p className="mt-2.5 text-xs leading-snug text-ink-soft">{item.note}</p>}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-12 flex flex-col items-center gap-3 py-16 text-center md:mt-16">
          <p className="text-base text-muted">{emptyState}</p>
          <button
            type="button"
            onClick={() => {
              setType("all");
              setQuery("");
            }}
            className="text-sm text-ink underline underline-offset-4 hover:text-brand"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

// The card's picture for items without a photo: the event cover's dark poster style (brand, a corner label, a brand
// rule and the title in caps). It repeats the card's text, so it's hidden from screen readers.
function Poster({ brand, corner, title }: { brand: string; corner: string; title: string }) {
  return (
    <div aria-hidden className="flex h-full flex-col bg-ink p-5 text-white transition-transform duration-700 ease-out group-hover:scale-105 md:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-base font-semibold">{brand}</span>
        <span className="text-right text-sm text-white/80">{corner}</span>
      </div>
      <span className="mt-auto block h-[3px] w-10 bg-brand" />
      <p className="mt-3 line-clamp-3 text-[1.375rem] leading-[1.15] font-medium uppercase md:text-[1.625rem]">{title}</p>
    </div>
  );
}
