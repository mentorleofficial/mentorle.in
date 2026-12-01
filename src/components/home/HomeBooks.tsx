import { BookCard } from "@/components/books/BookCard";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { BOOKS_PATH, homeBooks } from "@/data/books";
import { getBooks } from "@/lib/books/queries";

// Homepage "Books from our mentors": the featured books after the mentors grid, as in the wireframe. Three (one
// row of 3, or stacked on phones); a fourth shows only on the 2-column tablet grid so both rows are full.
// Hidden while no book is published.
export async function HomeBooks() {
  const books = await getBooks().catch(() => []);
  if (!books.length) return null;
  const shown = [...books.filter((book) => book.featured), ...books.filter((book) => !book.featured)].slice(0, 4);
  return (
    <section aria-labelledby="home-books-title" className="bg-dots py-[3.6rem] md:py-[5.4rem] lg:py-[7.3125rem]">
      <div className="container-page">
        <SectionHeader
          id="home-books-title"
          eyebrow={homeBooks.eyebrow}
          title={homeBooks.title}
          description={homeBooks.description}
          action={
            <ButtonLink href={BOOKS_PATH} variant="brand">
              {homeBooks.action}
            </ButtonLink>
          }
        />
        <ul data-animate="stagger" className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 md:mt-16 lg:grid-cols-3">
          {shown.map((book, index) => (
            <BookCard key={book.slug} book={book} onSurface={false} className={index === 3 ? "hidden sm:flex lg:hidden" : ""} />
          ))}
        </ul>
      </div>
    </section>
  );
}
