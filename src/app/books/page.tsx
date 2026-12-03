import { BooksPageContent } from "@/components/books/BooksPageContent";
import { booksPage } from "@/data/books";
import { pageMetadata } from "@/lib/seo/metadata";

const page = { path: "/books", title: booksPage.metaTitle, description: booksPage.metaDescription };
export const metadata = pageMetadata(page);

// The catalogue is cached data from the platform ("use cache" in getBooks), so it's part of the prerendered page.
export default function BooksPage() {
  return <BooksPageContent schema={page} />;
}
