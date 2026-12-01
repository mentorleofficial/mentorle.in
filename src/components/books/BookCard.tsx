import Link from "next/link";
import { BookCover } from "@/components/books/BookCover";
import { booksPage, priceOf, type Book } from "@/data/books";
import { formatRupees } from "@/data/payments";

const copy = booksPage.card;

// A book in a grid: the cover on a grey stage, then category, title, author, a line about it and the price (the
// cheapest format, with the MRP struck through when discounted). The cover and title open the book details (a
// modal over the page, or the book's page on a direct visit).
export function BookCard({ book, onSurface = true, className = "" }: { book: Book; onSurface?: boolean; className?: string }) {
  const href = `/books/${book.slug}`;
  const cheapest = book.formats.map((option) => priceOf(option)).sort((a, b) => a.price - b.price)[0];
  return (
    <li className={`group flex min-w-0 flex-col bg-white transition-colors duration-300 hover:border-ink/40 ${onSurface ? "border border-[#cbcbcb]" : "border border-line"} ${className}`}>
      <Link href={href} scroll={false} aria-label={`${book.title}: ${copy.view}`} className="flex h-[15rem] items-center justify-center bg-surface py-7 lg:h-[16rem]">
        <span className="flex h-full justify-center transition-transform duration-500 ease-out group-hover:-translate-y-1 motion-reduce:transition-none">
          <BookCover url={book.coverUrl} title={book.title} sizes="10rem" fit="height" />
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5 lg:p-6">
        {book.category && <p className="text-sm text-brand-dark">{book.category.label}</p>}
        <h3 className="mt-2 text-xl leading-snug font-medium text-ink lg:text-[1.375rem]">
          <Link href={href} scroll={false} className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
            {book.title}
          </Link>
        </h3>
        <p className="mt-1.5 text-sm text-ink-soft">{copy.by(book.author.name)}</p>
        {book.blurb && <p className="mt-3 text-base leading-snug text-ink/85">{book.blurb}</p>}
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="flex items-baseline gap-2">
              <span className="text-xl font-medium text-ink tabular-nums">{formatRupees(cheapest.price)}</span>
              {cheapest.discount > 0 && <s className="text-sm text-muted tabular-nums">{formatRupees(cheapest.mrp)}</s>}
            </p>
            <p className="mt-0.5 text-xs text-ink-soft">{copy.formats(book.formats.map((option) => option.format))}</p>
          </div>
          <Link href={href} scroll={false} tabIndex={-1} aria-hidden className="inline-flex items-center gap-1.5 text-sm text-brand-dark transition-colors hover:text-brand">
            {copy.view}
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" className="size-2.5">
              <path d="M2 10L10 2M4 2h6v6" />
            </svg>
          </Link>
        </div>
      </div>
    </li>
  );
}
