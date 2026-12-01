import type { Metadata } from "next";
import { BooksPageContent } from "@/components/books/BooksPageContent";
import { booksPage } from "@/data/books";

export const metadata: Metadata = {
  title: booksPage.metaTitle,
  description: booksPage.metaDescription,
};

// The catalogue is cached data from the platform ("use cache" in getBooks), so it's part of the prerendered page.
export default function BooksPage() {
  return <BooksPageContent />;
}
