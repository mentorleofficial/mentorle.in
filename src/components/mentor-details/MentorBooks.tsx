import { BookCard } from "@/components/books/BookCard";
import { Section, SectionHead } from "@/components/mentor-details/MentorProfileSections";
import { mentorBooksCopy as copy } from "@/data/books";
import type { MentorProfile } from "@/data/mentor-details";
import { mentorView } from "@/data/mentor-details";
import { getBooksByMentor } from "@/lib/books/queries";

// "Books by <mentor>" on their profile, when they have published books (resources later). Hidden otherwise.
export async function MentorBooks({ mentor }: { mentor: MentorProfile }) {
  const books = await getBooksByMentor(mentor.userId).catch(() => []);
  if (!books.length) return null;
  const { firstName } = mentorView(mentor);
  return (
    <Section id="books-title">
      <SectionHead id="books-title" eyebrowText={copy.eyebrow} titleText={copy.title(firstName)} />
      <ul data-animate="stagger" className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {books.map((book) => (
          <BookCard key={book.slug} book={book} onSurface={false} />
        ))}
      </ul>
    </Section>
  );
}
