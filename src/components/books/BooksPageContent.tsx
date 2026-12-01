import { BookCard } from "@/components/books/BookCard";
import { BooksCatalogue } from "@/components/books/BooksCatalogue";
import { BooksHero } from "@/components/books/BooksHero";
import { getBooks } from "@/lib/books/queries";

// /books: the dark band with fanned covers, then the catalogue on grey. Also the page under a book's modal.
export async function BooksPageContent() {
  const books = await getBooks();
  const featuredFirst = [...books.filter((book) => book.featured), ...books.filter((book) => !book.featured)];
  return (
    <>
      <BooksHero books={featuredFirst} />
      <section aria-label="Books" className="bg-surface py-14 md:py-20 lg:py-24">
        <div className="container-page">
          <BooksCatalogue
            books={books.map((book) => ({ slug: book.slug, title: book.title, blurb: book.blurb, category: book.category, author: book.author.name }))}
            cards={Object.fromEntries(books.map((book) => [book.slug, <BookCard key={book.slug} book={book} />]))}
          />
        </div>
      </section>
    </>
  );
}
