import { BookCard } from "@/components/books/BookCard";
import { BooksCatalogue } from "@/components/books/BooksCatalogue";
import { BooksHero } from "@/components/books/BooksHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { getBooks } from "@/lib/books/queries";
import { itemListSchema, pageSchemas } from "@/lib/seo/schema";

// /books: the dark band with fanned covers, then the catalogue on grey, with the listing's schema. Also the page
// under a book's modal (/books/<slug>, `behindBook`), where the book has the h1 and its own schema.
export async function BooksPageContent({ schema, behindBook = false }: { schema?: { title: string; description?: string; path: string }; behindBook?: boolean }) {
  const books = await getBooks();
  const featuredFirst = [...books.filter((book) => book.featured), ...books.filter((book) => !book.featured)];
  return (
    <>
      {schema && <JsonLd data={[...pageSchemas("CollectionPage", schema), itemListSchema(schema.title, books.map((book) => ({ name: book.title, path: `/books/${book.slug}` })))]} />}
      <BooksHero books={featuredFirst} behindBook={behindBook} />
      <section aria-labelledby="catalogue-title" className="bg-surface py-14 md:py-20 lg:py-24">
        {/* For screen readers and search engines: keeps the heading outline h1 → h2 → card h3s (the design has no visible title here). */}
        <h2 id="catalogue-title" className="sr-only">
          Books
        </h2>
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
