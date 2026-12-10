import { homeFaq } from "@/data/home";
import { SITE_NAME, llms } from "@/data/seo";
import { SITE_URL, company } from "@/data/site";
import { getBooks } from "@/lib/books/queries";
import { formatEventDate, formatEventDateRange } from "@/lib/dates";
import { getEvents } from "@/lib/events/queries";
import { getPublicMentors } from "@/lib/mentors/queries";

// /llms.txt (llmstxt.org): a plain Markdown map of the site for AI answer engines: what Mentorle is, the key pages
// with a line each, the current mentors, events and books (live from the database, cached for minutes like the
// pages), the FAQ and how to get in touch. Copy lives in src/data/seo.ts. Become a Mentor's FAQ is left out while its
// answers are placeholders.
const url = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;
const line = (text: string) => text.replace(/\s+/g, " ").trim();

export async function GET() {
  const [mentors, events, books] = await Promise.all([getPublicMentors().catch(() => []), getEvents().catch(() => []), getBooks().catch(() => [])]);
  const current = events.filter((event) => event.status === "upcoming" || event.status === "live");
  const past = events.filter((event) => event.status === "completed").reverse().slice(0, 10);

  const out: string[] = [`# ${SITE_NAME}`, "", `> ${llms.summary}`, "", ...llms.notes.map((note) => `- ${note}`), ""];

  for (const section of llms.sections) {
    out.push(`## ${section.title}`, "", ...section.links.map((link) => `- [${link.label}](${url(link.path)}): ${link.note}`), "");
  }

  if (mentors.length) {
    out.push(`## ${llms.mentorsTitle}`, "");
    for (const mentor of mentors) {
      const facts = [mentor.role, mentor.experience && `${mentor.years}+ years`, mentor.expertise.slice(0, 4).join(", ")].filter(Boolean);
      out.push(`- [${line(mentor.name)}](${url(`/mentors/${mentor.slug}`)}): ${line(facts.join(" · "))}`);
    }
    out.push("");
  }

  if (current.length || past.length) {
    out.push(`## ${llms.eventsTitle}`, "");
    for (const event of [...current, ...past]) {
      const dates = event.days.length > 1 ? `${formatEventDateRange(event.startsAt, event.endsAt)} (${event.days.length} days)` : formatEventDate(event.startsAt);
      const when = event.status === "completed" ? `past event, ${dates}` : dates;
      out.push(`- [${line(event.title)}](${url(`/events/${event.slug}`)}): ${line(`${when} · ${event.venue} · hosted by ${event.host}`)}`);
    }
    out.push("");
  }

  if (books.length) {
    out.push(`## ${llms.booksTitle}`, "");
    for (const book of books) {
      out.push(`- [${line(book.title)}](${url(`/books/${book.slug}`)}): by ${line(book.author.name)}${book.blurb ? `. ${line(book.blurb)}` : ""}`);
    }
    out.push("");
  }

  out.push("## FAQ", "");
  for (const item of homeFaq.items) out.push(`- **${item.question}** ${line(item.answer)}`);
  out.push("");

  out.push("## Contact", "", `- Email: ${company.support}`, `- Phone: ${company.phone}`, `- Office: ${company.address}`, `- Operator: ${company.legalName} (CIN ${company.cin})`, `- Contact form: ${url("/contact")}`, "");

  return new Response(out.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=600, stale-while-revalidate=3600" },
  });
}
