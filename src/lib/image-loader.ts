import { IMAGE_QUALITY, imageWidth } from "@/lib/image-sizes";
import { canOptimizeImage } from "@/lib/images";

// SVGs (logos, icons) are already small and sharp at any size; they load as they are.
const SVG = /\.svg(?:$|\?)/i;

// next/image's loader (next.config `images.loaderFile`). Images are resized by the site's own route
// (/api/img, src/app/api/img/route.ts) and cached by the CDN, instead of Vercel's Image Optimization, whose free
// allowance ran out (every /_next/image answered 402 Payment Required). Same widths and quality as before, so
// pages don't get heavier. Anything the route doesn't take (SVGs, other hosts) loads as it is, as it did before.
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  // Next wants the width in every URL; a #fragment carries it without changing the file the browser downloads.
  if (!canOptimizeImage(src) || SVG.test(src)) return `${src.split("#")[0]}#w=${width}`;
  return `/api/img?${new URLSearchParams({ src, w: String(imageWidth(width)), q: String(IMAGE_QUALITY) })}`;
}
