// Which images can go through Next's image optimizer (resized and re-encoded per screen): local files in public/
// and anything in this Supabase project's public storage (next.config's remotePatterns). Links to other hosts
// (stock sites, speaker photos pasted into the event form) can't, so they load as they are.
const STORAGE_PREFIX = `${(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "")}/storage/v1/object/public/`;

export function canOptimizeImage(src: string) {
  if (src.startsWith("/")) return true;
  return STORAGE_PREFIX.length > "/storage/v1/object/public/".length && src.startsWith(STORAGE_PREFIX);
}
