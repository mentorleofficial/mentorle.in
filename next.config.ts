import type { NextConfig } from "next";
import { DEVICE_SIZES, IMAGE_QUALITY, IMAGE_SIZES } from "./src/lib/image-sizes";

// Mentor photos live in the Supabase project's public storage buckets.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The legacy site's policy URLs (still linked from old emails and search results) point at the new pages.
  async redirects() {
    return [
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/private-policy", destination: "/privacy", permanent: true },
      { source: "/dpdp-compliance", destination: "/privacy", permanent: true },
      { source: "/terms-of-service", destination: "/terms", permanent: true },
      { source: "/terms-and-conditions", destination: "/terms", permanent: true },
      { source: "/refund-policy", destination: "/cancellation-and-refund-policy", permanent: true },
      { source: "/cancellation-policy", destination: "/cancellation-and-refund-policy", permanent: true },
    ];
  },
  images: {
    // Images are resized by the site's own route (/api/img) instead of Vercel's Image Optimization, whose free
    // allowance ran out (402 Payment Required). Same widths and quality as Next's defaults (src/lib/image-sizes.ts).
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: DEVICE_SIZES,
    imageSizes: IMAGE_SIZES,
    qualities: [IMAGE_QUALITY],
    remotePatterns: supabaseUrl ? [new URL("/storage/v1/object/public/**", supabaseUrl)] : [],
  },
  // The image route reads the site's own images from public/ on the server.
  outputFileTracingIncludes: { "/api/img": ["./public/**/*.{webp,png,jpg,jpeg,avif,gif}"] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
