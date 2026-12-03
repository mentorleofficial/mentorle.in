import { BookCover } from "@/components/books/BookCover";
import { booksPage, type Book } from "@/data/books";

const copy = booksPage.hero;

// The dark band of pages without a hero photo, with three covers fanned out on the right (the wireframe's stacked
// covers), from md up. Under a book's own page (/books/<slug>) the book is the page's heading, so the band's title
// drops to an h2 there (`behindBook`).
export function BooksHero({ books, behindBook = false }: { books: Book[]; behindBook?: boolean }) {
  const Title = behindBook ? "h2" : "h1";
  const fan = books.filter((book) => book.coverUrl).slice(0, 3);
  const place = ["left-0 top-[12%] -rotate-[8deg]", "left-1/2 top-0 z-10 -translate-x-1/2", "right-0 top-[12%] rotate-[8deg]"];
  return (
    <section aria-labelledby="books-title" className="overflow-hidden bg-ink text-white">
      <div className="container-page grid items-center gap-10 pt-28 pb-12 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:pt-[10.5rem] md:pb-16 lg:grid-cols-[minmax(0,1fr)_28rem] xl:pt-[11.5rem]">
        <div>
          <p data-hero="1" className="text-sm tracking-[0.06em] text-white/75 uppercase">
            {copy.eyebrow}
          </p>
          <Title id="books-title" data-hero="2" className="mt-4 max-w-[48rem] text-[2.125rem] leading-[1.18] font-medium tracking-[-0.01em] whitespace-pre-line md:text-5xl">
            {copy.title}
          </Title>
          <p data-hero="3" className="mt-5 max-w-[36rem] text-base leading-snug text-white/90 md:text-lg">
            {copy.subtitle}
          </p>
        </div>
        {fan.length === 3 && (
          <div data-hero="4" aria-hidden className="relative mx-auto hidden h-[17rem] w-full max-w-[22rem] md:block lg:h-[20rem]">
            {fan.map((book, index) => (
              <span key={book.id} className={`absolute w-[8.5rem] lg:w-[10.5rem] ${place[index]}`}>
                {/* Not eager: /books is prefetched from every page (header link), and eager images would leave "preloaded but
                    not used" hints there. On screen here, so they load straight away anyway. */}
                <BookCover url={book.coverUrl} title={book.title} sizes="11rem" />
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
