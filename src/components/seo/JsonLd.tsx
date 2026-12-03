// Structured data (schema.org JSON-LD) for search engines and AI answer engines. A plain <script>, not next/script:
// it's data, not code. "<" is escaped so text from the database can't close the tag (Next's JSON-LD guide).
// Build the objects with the helpers in src/lib/seo/schema.ts.
export function JsonLd({ data }: { data: object | object[] }) {
  const items = Array.isArray(data) ? data : [data];
  if (!items.length) return null;
  const payload = items.length === 1 ? { "@context": "https://schema.org", ...items[0] } : { "@context": "https://schema.org", "@graph": items };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(payload).replace(/</g, "\\u003c") }} />;
}
