import { Suspense } from "react";
import { BookModal } from "@/components/books/BookModal";

// Soft navigation to /books/<slug> (a book card on /books, the homepage or a mentor profile): the book opens in the
// modal over that page.
export default function BookIntercepted({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={null}>
      {params.then(({ slug }) => (
        <BookModal slug={slug} intercepted />
      ))}
    </Suspense>
  );
}
