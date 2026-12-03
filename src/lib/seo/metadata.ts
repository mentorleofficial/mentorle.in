import type { Metadata } from "next";
import { SITE_NAME, seo } from "@/data/seo";

// Every page's metadata goes through pageMetadata(), so none can miss its canonical URL or social preview:
//   export const metadata = pageMetadata({ title: "Find a Mentor", description: "…", path: "/mentors" });
// - `path` is the page's own clean URL (no query string). It becomes the canonical link and og:url; the root
//   layout's metadataBase makes both absolute. Filtered views (?category=, ?page=) therefore point at the clean page.
// - `image` is the page's own preview (a mentor photo, event banner, book cover). Without one the site's shared
//   preview (src/app/opengraph-image.jpg) is used. Square or portrait images get the small Twitter/X card.
// - `noindex` keeps the page out of search results (it's still crawlable, so engines see the noindex). Pages that
//   shouldn't be in the sitemap either are listed in src/lib/seo/routes.ts.
type PageImage = { url: string; width?: number; height?: number; alt?: string };

export type PageSeo = {
  title: string;
  description?: string;
  // Leave out only on noindex pages without one clean URL (e.g. /jobs/<id>/apply).
  path?: string;
  image?: PageImage;
  // A portrait or square image (photos, covers): the small card instead of the large one.
  compactImage?: boolean;
  noindex?: boolean;
  type?: "website" | "article" | "profile";
  // The homepage: the title as-is, without "| Mentorle".
  absoluteTitle?: boolean;
};

export function pageMetadata({ title, description, path, image, compactImage, noindex, type = "website", absoluteTitle }: PageSeo): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const preview = image ?? seo.image;
  const desc = description ?? seo.description;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: desc,
    ...(path ? { alternates: { canonical: path } } : {}),
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: seo.locale,
      ...(path ? { url: path } : {}),
      title: fullTitle,
      description: desc,
      images: [{ url: preview.url, ...(preview.width ? { width: preview.width, height: preview.height } : {}), alt: preview.alt ?? title }],
    },
    twitter: {
      card: image && compactImage ? "summary" : "summary_large_image",
      title: fullTitle,
      description: desc,
      images: [{ url: preview.url, alt: preview.alt ?? title }],
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

// Ends a sentence with a full stop if it has none, so joined parts read properly ("…consulting game. Expertise: …").
export const sentence = (text: string) => (/[.!?…]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`);

// A description that fits search results: whitespace collapsed, cut at a word under `max` characters.
export function clip(text: string, max = 158) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/[\s,.;:–—-]+\S*$/, "")}…`;
}

// The first title that fits search results (about 60 characters with " | Mentorle"), e.g. "Name, Role at Company",
// then "Name, Role", then "Name, Mentor". The last one is used whatever its length.
export function fitTitle(...candidates: (string | false | null | undefined)[]) {
  const options = candidates.filter((candidate): candidate is string => !!candidate).map((candidate) => candidate.replace(/\s+/g, " ").trim());
  return options.find((option) => option.length <= 50) ?? options[options.length - 1];
}
