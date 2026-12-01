"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { scrollToElement } from "@/components/motion/SmoothScroll";
import { Pagination } from "@/components/ui/Pagination";
import { booksPage, type Book } from "@/data/books";

const copy = booksPage.catalogue;

export type CatalogueBook = Pick<Book, "slug" | "title" | "blurb" | "category"> & { author: string };

// Columns of the grid below (1 / sm 2 / lg 3 / xl 4), so a page can hold whole rows: about 15 books a page,
// rounded up to fill the last row (15 at 1 or 3 columns, 16 at 2 or 4). The server render assumes 3 columns.
const COLUMN_QUERIES = ["(min-width: 80rem)", "(min-width: 64rem)", "(min-width: 40rem)"] as const;
const TARGET_PER_PAGE = 15;
function subscribeColumns(onChange: () => void) {
  const lists = COLUMN_QUERIES.map((query) => window.matchMedia(query));
  lists.forEach((list) => list.addEventListener("change", onChange));
  return () => lists.forEach((list) => list.removeEventListener("change", onChange));
}
const columnsNow = () => {
  const index = COLUMN_QUERIES.findIndex((query) => window.matchMedia(query).matches);
  return index === -1 ? 1 : 4 - index;
};
const perPageFor = (columns: number) => Math.ceil(TARGET_PER_PAGE / columns) * columns;

const matches = (book: CatalogueBook, query: string) => {
  if (!query) return true;
  const haystack = [book.title, book.author, book.blurb ?? "", book.category?.label ?? ""].join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((term) => haystack.includes(term));
};

// The /books filter bar (the offers page's pattern): search, category tabs with counts (in the order set in
// Admin → Books → Categories), then the grid with page numbers. Category and page live in the URL
// (?category=…&page=2); changing the search or category goes back to page 1. The cards are rendered on the server
// and passed in by slug, so this only decides which are shown.
export function BooksCatalogue({ books, cards }: { books: CatalogueBook[]; cards: Record<string, ReactNode> }) {
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const columns = useSyncExternalStore(subscribeColumns, columnsNow, () => 3);
  const perPage = perPageFor(columns);
  const rootRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const trimmed = query.trim();

  const categories = useMemo(() => {
    const bySlug = new Map<string, NonNullable<Book["category"]>>();
    for (const book of books) if (book.category) bySlug.set(book.category.slug, book.category);
    return [...bySlug.values()].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.label.localeCompare(b.label));
  }, [books]);
  const searched = useMemo(() => books.filter((book) => matches(book, trimmed)), [books, trimmed]);
  const results = category ? searched.filter((book) => book.category?.slug === category) : searched;
  const pageCount = Math.max(1, Math.ceil(results.length / perPage));
  const current = Math.min(page, pageCount);
  const shownBooks = results.slice((current - 1) * perPage, current * perPage);
  const tabs = [
    { slug: "", label: copy.all, count: searched.length },
    ...categories.map((entry) => ({ slug: entry.slug, label: entry.label, count: searched.filter((book) => book.category?.slug === entry.slug).length })),
  ];

  // The prerendered page is "All, page 1"; pick up ?category= and ?page= once in the browser.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("category");
    const pageFromUrl = Number(params.get("page"));
    queueMicrotask(() => {
      if (fromUrl && books.some((book) => book.category?.slug === fromUrl)) setCategory(fromUrl);
      if (Number.isInteger(pageFromUrl) && pageFromUrl > 1) setPage(pageFromUrl);
    });
  }, [books]);

  // Keep the URL in step (replace, not push, so Back leaves the page instead of stepping through filters). Only on
  // /books itself: under a book's modal the address is the book's.
  useEffect(() => {
    if (window.location.pathname !== "/books") return;
    const params = new URLSearchParams(window.location.search);
    if (category) params.set("category", category);
    else params.delete("category");
    if (current > 1) params.set("page", String(current));
    else params.delete("page");
    const search = params.toString();
    const url = `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`;
    if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) window.history.replaceState(window.history.state, "", url);
  }, [category, current]);

  const choose = (next: string) => {
    setCategory(next);
    setPage(1);
  };
  const goTo = (next: number) => {
    setPage(next);
    if (rootRef.current) scrollToElement(rootRef.current, 120);
  };

  // Animate only when what's shown changes (see MentorDirectory for why a first-run flag isn't enough).
  const shown = useRef({ category, query: trimmed, page: current });
  useGSAP(
    () => {
      const previous = shown.current;
      if (previous.category === category && previous.query === trimmed && previous.page === current) return;
      shown.current = { category, query: trimmed, page: current };
      const items = gridRef.current?.children;
      if (!items?.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(items, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out", stagger: 0.05, overwrite: true });
    },
    { dependencies: [category, trimmed, current], scope: gridRef },
  );

  return (
    <div ref={rootRef}>
      <div data-animate="fade-up">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block w-full lg:w-[29.5625rem]">
            <span className="sr-only">{copy.searchLabel}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="pointer-events-none absolute top-1/2 left-[1.125rem] size-4 -translate-y-1/2 text-ink" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder={copy.searchPlaceholder}
              className="h-[2.3125rem] w-full border border-[#dadada] bg-transparent pr-4 pl-[2.75rem] text-sm text-ink transition-colors duration-300 placeholder:text-ink/70 hover:border-ink/50 focus:border-ink focus:outline-none"
            />
          </label>
          <p className="text-sm text-ink-soft" aria-live="polite">
            {copy.count(results.length)}
            {pageCount > 1 ? ` · ${copy.pageOf(current, pageCount)}` : ""}
          </p>
        </div>

        {categories.length > 1 && (
          <div role="group" aria-label={copy.label} className="no-scrollbar -mx-[var(--gutter)] mt-4 flex gap-3 overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
            {tabs.map((tab) => {
              const active = category === tab.slug;
              return (
                <button
                  key={tab.slug || "all"}
                  type="button"
                  aria-pressed={active}
                  onClick={() => choose(tab.slug)}
                  className={`inline-flex h-[2.3125rem] shrink-0 items-center gap-2 border px-[1.125rem] text-sm whitespace-nowrap transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                    active ? "border-ink bg-ink text-white" : "border-[#dadada] text-ink hover:border-ink"
                  }`}
                >
                  {tab.label}
                  <span className={`tabular-nums ${active ? "text-white/70" : "text-ink-soft"}`}>{tab.count}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {results.length > 0 ? (
        <>
          <ul ref={gridRef} data-animate="stagger" className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 md:mt-12 lg:grid-cols-3 xl:grid-cols-4">
            {shownBooks.map((book) => cards[book.slug])}
          </ul>
          {pageCount > 1 && (
            <div className="mt-10 md:mt-12">
              <Pagination
                page={current}
                pageCount={pageCount}
                onChange={goTo}
                label={copy.pagination}
                summary={copy.showing((current - 1) * perPage + 1, Math.min(current * perPage, results.length), results.length)}
              />
            </div>
          )}
        </>
      ) : (
        <div className="mt-10 flex flex-col items-center gap-3 py-16 text-center md:mt-12">
          <p className="text-base text-muted">{books.length ? copy.noMatch : copy.empty}</p>
          {books.length > 0 && (
            <button
              type="button"
              onClick={() => {
                choose("");
                setQuery("");
              }}
              className="text-sm text-ink underline underline-offset-4 hover:text-brand"
            >
              {copy.clear}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
