import { getImageProps } from "next/image";
import { canOptimizeImage } from "@/lib/images";

// A book cover (portrait, with a soft drop shadow like a printed book), or a plain ink placeholder with the title.
// A plain <img>: covers are small WebP files (Admin → Books) whose proportions vary a little, and each must keep its
// own shape. fit "height": fill the parent's height, so cards in a grid line up.
export function BookCover({ url, title, className = "", sizes = "14rem", priority = false, fit = "width" }: { url: string | null; title: string; className?: string; sizes?: string; priority?: boolean; fit?: "width" | "height" }) {
  const shadow = "shadow-[0_0.75rem_1.75rem_rgba(0,0,0,0.18)]";
  if (!url)
    return (
      <span className={`flex aspect-[472/670] ${fit === "height" ? "h-full" : "w-full"} items-end bg-ink p-3 text-left text-sm leading-snug font-medium text-white ${shadow} ${className}`}>
        {title}
      </span>
    );
  return (
    // "auto 472/670": the placeholder's shape holds the space until the image loads, then the cover's own proportions
    // take over, so the dialog doesn't jump when it arrives (Lighthouse measured a 0.34 layout shift without it).
    // Covers on the platform's storage get a resized srcSet for `sizes` (getImageProps); the 472×670 width and height
    // only seed the srcSet and the placeholder shape, the CSS below keeps each cover's own proportions.
    // eslint-disable-next-line @next/next/no-img-element -- see above
    <img {...coverProps(url, sizes)} alt="" loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" className={`[aspect-ratio:auto_472/670] ${fit === "height" ? "h-full w-auto" : "h-auto w-full"} max-w-none ${shadow} ${className}`} />
  );
}

function coverProps(url: string, sizes: string) {
  if (!canOptimizeImage(url)) return { src: url };
  const { props } = getImageProps({ src: url, alt: "", width: 472, height: 670, sizes });
  return { src: props.src, srcSet: props.srcSet, sizes: props.sizes };
}
