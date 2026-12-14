import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { IMAGE_QUALITY, IMAGE_WIDTHS } from "@/lib/image-sizes";

// GET /api/img?src=<path or storage URL>&w=<width>&q=<quality>
//
// The site's own image resizer (next/image's loader, src/lib/image-loader.ts). Vercel's Image Optimization is
// metered and its free allowance ran out (402 Payment Required on every /_next/image); this does the same job
// with sharp, and the CDN keeps each result, so an image is resized once per width per deployment.
//
// Only the site's own files in public/ and this Supabase project's public storage, only the widths next/image
// uses and one quality: nothing else can be fetched or cached through it.

const STORAGE_PREFIX = `${(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "")}/storage/v1/object/public/`;
const LOCAL_IMAGE = /^\/(?!\/)[\w\-./%]+\.(?:webp|png|jpe?g|avif|gif)$/i;
const MAX_SOURCE_BYTES = 15 * 1024 * 1024;
const PUBLIC_DIR = path.join(process.cwd(), "public");

const fail = (status: number, message: string) => new Response(message, { status, headers: { "Cache-Control": "no-store" } });

async function source(src: string): Promise<Buffer | null> {
  if (LOCAL_IMAGE.test(src)) {
    const file = path.join(PUBLIC_DIR, decodeURIComponent(src));
    if (!file.startsWith(PUBLIC_DIR + path.sep)) return null;
    return readFile(file).catch(() => null);
  }
  if (STORAGE_PREFIX.length > "/storage/v1/object/public/".length && src.startsWith(STORAGE_PREFIX) && !src.includes("..")) {
    const response = await fetch(src, { cache: "no-store", signal: AbortSignal.timeout(15000) }).catch(() => null);
    if (!response?.ok || !/^image\//.test(response.headers.get("content-type") ?? "")) return null;
    if (Number(response.headers.get("content-length") ?? 0) > MAX_SOURCE_BYTES) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    return bytes.length > MAX_SOURCE_BYTES ? null : bytes;
  }
  return null;
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const src = params.get("src") ?? "";
  const width = Number(params.get("w"));
  const quality = Number(params.get("q") ?? IMAGE_QUALITY);
  if (!IMAGE_WIDTHS.includes(width)) return fail(400, "width not allowed");
  if (quality !== IMAGE_QUALITY) return fail(400, "quality not allowed");

  const input = await source(src);
  if (!input) return fail(404, "image not found");

  try {
    const output = await sharp(input, { failOn: "none", limitInputPixels: 50_000_000 })
      .rotate() // respect the photo's orientation tag
      .resize({ width, withoutEnlargement: true })
      .webp({ quality })
      .toBuffer();
    return new Response(new Uint8Array(output), {
      headers: {
        "Content-Type": "image/webp",
        // Browsers keep it a day; the CDN keeps it until the next deployment (and serves the old copy while it refreshes).
        "Cache-Control": "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'",
      },
    });
  } catch {
    return fail(415, "not an image");
  }
}
