import type { Metadata } from "next";
import { Suspense } from "react";
import { BookModal } from "@/components/books/BookModal";
import { BooksPageContent } from "@/components/books/BooksPageContent";
import { JsonLd } from "@/components/seo/JsonLd";
import { booksPage } from "@/data/books";
import { getBook, getBookSlugs } from "@/lib/books/queries";
import { clip, fitTitle, pageMetadata } from "@/lib/seo/metadata";
import { bookSchema, breadcrumbSchema } from "@/lib/seo/schema";

export async function generateStaticParams() {
  const slugs = await getBookSlugs();
  // Cache Components needs at least one path; with no published books yet, a placeholder that renders the 404.
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "no-books-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/books/[slug]">): Promise<Metadata> {
  const book = await getBook((await params).slug);
  if (!book) return { title: "Book not found", robots: { index: false } };
  return pageMetadata({
    title: fitTitle(`${book.title} by ${book.author.name}`, book.title),
    // The blurb, topped up with the description when it's short, then the author and formats.
    description: clip(
      [book.blurb, !book.blurb || book.blurb.length < 80 ? book.description : null, `By ${book.author.name}.`, booksPage.metaFormats(book.formats.map((option) => option.format))]
        .filter(Boolean)
        .join(" "),
    ),
    path: `/books/${book.slug}`,
    image: book.coverUrl ? { url: book.coverUrl, alt: book.title } : undefined,
    compactImage: true,
  });
}

// A direct visit or refresh of a book: the catalogue with the book open in the modal over it (closing lands on
// /books). Clicking a book elsewhere opens the same modal over that page instead (@auth/(.)books/[slug]).
export default function BookPage({ params }: PageProps<"/books/[slug]">) {
  return (
    <>
      <BooksPageContent behindBook />
      <Suspense fallback={null}>
        {params.then(({ slug }) => (
          <>
            <BookJsonLd slug={slug} />
            <BookModal slug={slug} intercepted={false} />
          </>
        ))}
      </Suspense>
    </>
  );
}

async function BookJsonLd({ slug }: { slug: string }) {
  const book = await getBook(slug);
  if (!book) return null;
  return <JsonLd data={[bookSchema(book), breadcrumbSchema([{ name: booksPage.metaTitle, path: "/books" }, { name: book.title, path: `/books/${book.slug}` }])]} />;
}
