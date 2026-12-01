import { cacheLife, cacheTag } from "next/cache";
import type { Book, BookFormat } from "@/data/books";
import { getPublicMentors } from "@/lib/mentors/queries";
import { publicSupabase } from "@/lib/supabase/public";

// Published books from the platform (Admin → Books), cached like mentors and events. Only public columns are read;
// e-book files are private and reached through My orders.

type Row = {
  id: string;
  slug: string;
  title: string;
  blurb: string | null;
  description: string | null;
  cover_path: string | null;
  mentor_id: string | null;
  author_name: string | null;
  featured: boolean;
  sort_order: number;
  resource_categories: { slug: string; label: string; sort_order: number } | null;
  resource_formats: { id: string; format: BookFormat; mrp: number | string; discount_percent: number | string; member_discount_percent: number | string; gst_percent: number | string; shipping_fee: number | string; is_active: boolean; file_name: string | null }[];
};

const coverUrl = (path: string | null) =>
  path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/resource-covers/${path.split("/").map(encodeURIComponent).join("/")}` : null;

const FORMAT_ORDER: BookFormat[] = ["ebook", "paperback"];

export async function getBooks(): Promise<Book[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("books");
  const [{ data, error }, mentors] = await Promise.all([
    publicSupabase()
      .from("resources")
      .select(
        "id, slug, title, blurb, description, cover_path, mentor_id, author_name, featured, sort_order, resource_categories(slug, label, sort_order), resource_formats(id, format, mrp, discount_percent, member_discount_percent, gst_percent, shipping_fee, is_active, file_name)",
      )
      .eq("kind", "book")
      .eq("status", "published")
      .order("sort_order", { ascending: true })
      .order("title", { ascending: true }),
    getPublicMentors().catch(() => []),
  ]);
  // Before the platform's resource-store migration is on a database (PGRST205 / 42P01) there are simply no books,
  // so a site deploy that lands before `db push` still builds.
  if (error && (error.code === "PGRST205" || error.code === "42P01")) return [];
  if (error) throw new Error(`resources read failed: ${error.message}`);
  const byId = new Map(mentors.filter((mentor) => mentor.userId).map((mentor) => [mentor.userId as string, mentor]));
  return ((data ?? []) as unknown as Row[])
    .map((row): Book => {
      const mentor = row.mentor_id ? byId.get(row.mentor_id) : undefined;
      return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        blurb: row.blurb,
        description: row.description,
        category: row.resource_categories ? { slug: row.resource_categories.slug, label: row.resource_categories.label, sortOrder: row.resource_categories.sort_order } : null,
        coverUrl: coverUrl(row.cover_path),
        author: { name: mentor?.name ?? row.author_name ?? "Mentorle", mentorSlug: mentor?.slug ?? null },
        mentorId: row.mentor_id,
        featured: row.featured,
        formats: row.resource_formats
          // An e-book without its file uploaded isn't for sale yet (the database refuses the order too).
          .filter((format) => format.is_active && (format.format !== "ebook" || format.file_name))
          .sort((a, b) => FORMAT_ORDER.indexOf(a.format) - FORMAT_ORDER.indexOf(b.format))
          .map((format) => ({
            id: format.id,
            format: format.format,
            mrp: Number(format.mrp),
            discountPercent: Number(format.discount_percent),
            memberDiscountPercent: Number(format.member_discount_percent),
            gstPercent: Number(format.gst_percent),
            shippingFee: Number(format.shipping_fee),
          })),
      };
    })
    .filter((book) => book.formats.length > 0);
}

export async function getBook(slug: string) {
  return (await getBooks()).find((book) => book.slug === slug) ?? null;
}

export async function getBookSlugs() {
  return (await getBooks()).map((book) => book.slug);
}

export async function getBooksByMentor(mentorId: string) {
  return (await getBooks()).filter((book) => book.mentorId === mentorId);
}
