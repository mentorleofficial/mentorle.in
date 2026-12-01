import { AuthModal } from "@/components/auth/AuthModal";
import { BookFlow } from "@/components/books/BookFlow";
import { getBook } from "@/lib/books/queries";

// The book details / checkout dialog with the book's data read on the server. `intercepted`: opened over the page
// the student clicked from (soft navigation); otherwise over /books, where closing lands.
export async function BookModal({ slug, intercepted }: { slug: string; intercepted: boolean }) {
  const book = await getBook(slug);
  return <AuthModal mode="book" intercepted={intercepted} closeHref="/books" widthClass="max-w-[57rem]" content={<BookFlow book={book} />} />;
}
