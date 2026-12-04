// Crawls the sitemap of a running site and checks every page's search basics. Run against a production build:
//   npm run build && npm start        (in one terminal)
//   npm run seo:check                 (defaults to http://localhost:3000)
//   npm run seo:check -- https://mentorle.in
// Checks: status 200; a <title> and meta description (unique, sensible length); a canonical URL that is the page
// itself (on the site's own address, so the build's NEXT_PUBLIC_SITE_URL); indexable; exactly one <h1>; no skipped
// heading levels; every <img> has an alt attribute (alt="" is fine for decorative images); og:image present;
// JSON-LD parses. Plus robots.txt, sitemap.xml, llms.txt, and a real 404 for unknown mentor/event/book slugs.
// Exits 1 if anything fails (warnings don't).

const base = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const failures = [];
const warnings = [];
let urls = [];
const fail = (page, message) => failures.push(`${page}: ${message}`);
const warn = (page, message) => warnings.push(`${page}: ${message}`);

const get = async (path) => {
  const response = await fetch(`${base}${path}`, { headers: { accept: "text/html,*/*", "user-agent": "mentorle-seo-check" }, redirect: "manual" });
  return { status: response.status, text: await response.text(), type: response.headers.get("content-type") ?? "" };
};
const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`, "i"))?.[1];
const decode = (text) => text.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const meta = (html, key, value) => {
  for (const tag of html.match(/<meta [^>]*>/gi) ?? []) if (attr(tag, key) === value) return decode(attr(tag, "content") ?? "");
  return undefined;
};

// robots.txt / llms.txt / sitemap
const robots = await get("/robots.txt");
if (robots.status !== 200 || !/Sitemap:/i.test(robots.text)) fail("/robots.txt", `status ${robots.status} or no Sitemap line`);
const llms = await get("/llms.txt");
if (llms.status !== 200 || !llms.text.startsWith("# ")) fail("/llms.txt", `status ${llms.status} or not Markdown`);
const sitemap = await get("/sitemap.xml");
if (sitemap.status !== 200) {
  fail("/sitemap.xml", `status ${sitemap.status}`);
  report();
}
urls = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => decode(match[1]));
const siteOrigin = new URL(urls[0]).origin;
console.log(`${urls.length} URLs in the sitemap (site address ${siteOrigin}), checking against ${base}\n`);

const titles = new Map();
const descriptions = new Map();
for (const loc of urls) {
  const path = new URL(loc).pathname;
  const page = await get(path);
  if (page.status !== 200) {
    fail(path, `status ${page.status}`);
    continue;
  }
  const html = page.text;
  const head = html.slice(0, html.indexOf("</head>") + 7) || html;
  // Streamed metadata can land in <body> too, so look in the whole document.
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  const description = meta(html, "name", "description");
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const robotsMeta = meta(html, "name", "robots");
  const ogImage = meta(html, "property", "og:image");

  if (!title) fail(path, "no <title>");
  else {
    if (title.length > 65) warn(path, `title is ${title.length} chars: "${title}"`);
    titles.set(title, [...(titles.get(title) ?? []), path]);
  }
  if (!description) fail(path, "no meta description");
  else {
    if (description.length < 50 || description.length > 165) warn(path, `description is ${description.length} chars`);
    descriptions.set(description, [...(descriptions.get(description) ?? []), path]);
  }
  if (!canonical) fail(path, "no canonical");
  else if (decode(canonical) !== loc) fail(path, `canonical is ${canonical}, not ${loc}`);
  if (robotsMeta && /noindex/i.test(robotsMeta)) fail(path, "is noindex but in the sitemap");
  if (!ogImage) fail(path, "no og:image");

  const body = html.slice(head.length);
  const headings = [...body.matchAll(/<h([1-6])[\s>]/g)].map((match) => Number(match[1]));
  const h1s = headings.filter((level) => level === 1).length;
  if (h1s !== 1) fail(path, `${h1s} <h1> elements`);
  for (let i = 1; i < headings.length; i++) {
    if (headings[i] > headings[i - 1] + 1) {
      warn(path, `heading level skipped (h${headings[i - 1]} → h${headings[i]})`);
      break;
    }
  }
  const noAlt = (html.match(/<img [^>]*>/gi) ?? []).filter((tag) => !/\salt=/i.test(tag));
  if (noAlt.length) fail(path, `${noAlt.length} <img> without alt`);

  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(match[1]);
    } catch {
      fail(path, "JSON-LD doesn't parse");
    }
  }
  if (!/application\/ld\+json/.test(html)) warn(path, "no JSON-LD");
}

for (const [title, paths] of titles) if (paths.length > 1) fail(paths.join(", "), `share the title "${title}"`);
for (const [, paths] of descriptions) if (paths.length > 1) fail(paths.join(", "), "share a description");

for (const path of ["/mentors/zz-no-such-mentor", "/events/zz-no-such-event", "/books/zz-no-such-book", "/zz-no-such-page"]) {
  const page = await get(path);
  if (page.status !== 404) fail(path, `status ${page.status}, expected 404`);
}

report();

function report() {
  for (const message of warnings) console.log(`WARN ${message}`);
  for (const message of failures) console.log(`FAIL ${message}`);
  console.log(`\n${urls.length} pages checked: ${failures.length} failures, ${warnings.length} warnings`);
  process.exit(failures.length ? 1 : 0);
}
