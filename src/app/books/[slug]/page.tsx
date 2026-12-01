import type { Metadata } from "next";
import { Suspense } from "react";
import { BookModal } from "@/components/books/BookModal";
import { BooksPageContent } from "@/components/books/BooksPageContent";
import { getBook, getBookSlugs } from "@/lib/books/queries";

export async function generateStaticParams() {
  const slugs = await getBookSlugs();
  // Cache Components needs at least one path; with no published books yet, a placeholder that renders the 404.
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "no-books-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/books/[slug]">): Promise<Metadata> {
  const book = await getBook((await params).slug);
  if (!book) return { title: "Book not found", robots: { index: false } };
  return {
    title: book.title,
    description: [book.blurb ?? book.description, `By ${book.author.name}.`].filter(Boolean).join(" ").slice(0, 160),
    openGraph: book.coverUrl ? { images: [{ url: book.coverUrl, alt: book.title }] } : undefined,
  };
}

// A direct visit or refresh of a book: the catalogue with the book open in the modal over it (closing lands on
// /books). Clicking a book elsewhere opens the same modal over that page instead (@auth/(.)books/[slug]).
export default function BookPage({ params }: PageProps<"/books/[slug]">) {
  return (
    <>
      <BooksPageContent />
      <Suspense fallback={null}>
        {params.then(({ slug }) => (
          <BookModal slug={slug} intercepted={false} />
        ))}
      </Suspense>
    </>
  );
}
