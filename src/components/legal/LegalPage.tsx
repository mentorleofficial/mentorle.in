import Link from "next/link";
import type { ReactNode } from "react";
import { LEGAL_PAGES, legalCopy } from "@/data/legal";
import type { LegalBlock, LegalDocument, LegalSection, LegalTable } from "@/data/legal";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageSchemas } from "@/lib/seo/schema";

// The legal and policy pages (Privacy Policy, Terms & Conditions, Mentor Terms, Cancellation and Refund Policy,
// Community Guidelines). No Figma: built from the site's patterns. A dark header band (the event hero without a
// photo), then white reading space in the page column: a sticky "On this page" list beside the text from lg, the
// company facts in a surface box, sections split by hairlines, card-title headings, 16px body and the event pages'
// square bullets. Tables become stacked cards on phones.

const body = "text-base leading-[1.8125] text-ink/85";
const linkClass = "font-medium text-ink underline underline-offset-4 transition-colors hover:text-brand";

// Mentions of the other policies, email addresses and the website become links. A document's mentions of itself
// ("this Privacy Policy") stay plain text.
// Every name is matched (longest first), so "Mentor Terms & Conditions" is never read as "Terms & Conditions"; the
// page's own names just aren't linked.
const NAMES: { name: string; href: string }[] = LEGAL_PAGES.flatMap((page) => page.names.map((name) => ({ name, href: page.href }))).sort((a, b) => b.name.length - a.name.length);

function linkify(text: string, selfHref: string): ReactNode[] {
  const names = NAMES;
  const escaped = names.map(({ name }) => name.replace(/[.*+?^${}()|[\]\\&]/g, "\\$&"));
  const pattern = new RegExp(`(${[...escaped, "[\\w.+-]+@mentorle\\.in", "https://mentorle\\.in"].join("|")})`, "g");
  return text.split(pattern).map((part, index) => {
    if (index % 2 === 0) return part;
    if (part.includes("@")) {
      return (
        <a key={index} href={`mailto:${part}`} className={linkClass}>
          {part}
        </a>
      );
    }
    if (part.startsWith("https://")) {
      return (
        <Link key={index} href="/" className={linkClass}>
          {part}
        </Link>
      );
    }
    const target = names.find(({ name }) => name === part);
    return target && target.href !== selfHref ? (
      <Link key={index} href={target.href} className={linkClass}>
        {part}
      </Link>
    ) : (
      part
    );
  });
}

// "Email: support@…" / "Grievance Officer: Rachit Jain": the short label before the colon is set in medium weight
// so the list scans; the wording itself is unchanged.
function Rich({ text, selfHref }: { text: string; selfHref: string }) {
  const match = text.match(/^([^:.,]{3,40}):\s(.+)$/);
  if (!match) return <>{linkify(text, selfHref)}</>;
  return (
    <>
      <span className="font-medium text-ink">{match[1]}:</span> {linkify(match[2], selfHref)}
    </>
  );
}

function Table({ table }: { table: LegalTable }) {
  return (
    <>
      {/* md+: a bordered table with a surface header row. */}
      <div className="hidden overflow-hidden border border-line md:block">
        <table className="w-full border-collapse text-left text-[0.9375rem] leading-relaxed">
          <thead className="bg-surface">
            <tr>
              {table.columns.map((column) => (
                <th key={column} scope="col" className="border-b border-line px-5 py-3.5 font-medium text-ink">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row[0]} className="align-top not-last:border-b not-last:border-line">
                {row.map((cell, index) => (
                  <td key={index} className={`px-5 py-4 ${index === 0 ? "font-medium text-ink" : "text-ink/85"}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Phones: one card per row, column names as labels. */}
      <div className="space-y-3 md:hidden">
        {table.rows.map((row) => (
          <dl key={row[0]} className="border border-line p-4">
            <dt className="sr-only">{table.columns[0]}</dt>
            <dd className="text-base font-medium text-ink">{row[0]}</dd>
            {row.slice(1).map((cell, index) => (
              <div key={index} className="mt-3">
                <dt className="text-sm text-ink-soft">{table.columns[index + 1]}</dt>
                <dd className="mt-0.5 text-[0.9375rem] leading-relaxed text-ink/85">{cell}</dd>
              </div>
            ))}
          </dl>
        ))}
      </div>
    </>
  );
}

function Block({ block, selfHref }: { block: LegalBlock; selfHref: string }) {
  if ("p" in block)
    return (
      <p className={body}>
        <Rich text={block.p} selfHref={selfHref} />
      </p>
    );
  if ("h3" in block) return <h3 className="pt-2 text-lg font-medium text-ink">{block.h3}</h3>;
  if ("table" in block) return <Table table={block.table} />;
  if ("ol" in block)
    return (
      <ol className="space-y-3">
        {block.ol.map((item, index) => (
          <li key={item} className={`flex gap-3 ${body}`}>
            <span className="w-5 shrink-0 text-right font-medium text-ink tabular-nums">{index + 1}.</span>
            <span>
              <Rich text={item} selfHref={selfHref} />
            </span>
          </li>
        ))}
      </ol>
    );
  return (
    <ul className="space-y-3">
      {block.ul.map((item) => (
        <li key={item} className={`flex gap-3 ${body}`}>
          <span className="mt-3 size-1 shrink-0 bg-ink-soft" aria-hidden />
          <span>
            <Rich text={item} selfHref={selfHref} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function Section({ section, selfHref }: { section: LegalSection; selfHref: string }) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-8 border-t border-line pt-9 md:pt-10">
      <h2 id={`${section.id}-title`} className="text-xl font-medium text-ink lg:text-2xl">
        {section.title}
      </h2>
      <div className="mt-4 space-y-4">
        {section.blocks.map((block, index) => (
          <Block key={index} block={block} selfHref={selfHref} />
        ))}
      </div>
    </section>
  );
}

export function LegalPage({ document, children }: { document: LegalDocument; children?: ReactNode }) {
  const dates = [
    document.effectiveDate && `${legalCopy.effective} ${document.effectiveDate}`,
    document.lastUpdated && document.lastUpdated !== document.effectiveDate && `${legalCopy.lastUpdated} ${document.lastUpdated}`,
  ].filter(Boolean);
  return (
    <>
      <JsonLd data={pageSchemas("WebPage", { title: document.title, path: document.href })} />
      <section aria-labelledby="legal-title" className="bg-ink text-white">
        <div className="container-page pt-28 pb-12 md:pt-[10.5rem] md:pb-16 xl:pt-[12.125rem]">
          <p data-hero="1" className="text-sm tracking-[0.06em] text-white/75 uppercase">
            {legalCopy.eyebrow}
          </p>
          <h1 id="legal-title" data-hero="2" className="mt-4 max-w-[48rem] text-[2.125rem] leading-[1.18] font-medium tracking-[-0.01em] md:text-5xl">
            {document.title}
          </h1>
          {document.subtitle && (
            <p data-hero="3" className="mt-5 max-w-[42rem] text-base leading-snug text-white/90 md:text-lg">
              {document.subtitle}
            </p>
          )}
          {dates.length > 0 && (
            <p data-hero="4" className="mt-6 text-sm text-white/75">
              {dates.join(" · ")}
            </p>
          )}
        </div>
      </section>

      <div className="bg-white py-14 md:py-20 lg:py-24">
        <div className="container-page lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16 xl:gap-24">
          <nav aria-label={legalCopy.onThisPage} className="hidden lg:block">
            <div className="sticky top-8">
              <p className="text-sm text-ink-soft">{legalCopy.onThisPage}</p>
              <ol className="mt-4 space-y-1 border-l border-line">
                {document.sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sm leading-snug text-ink/80 transition-colors hover:border-brand hover:text-ink"
                    >
                      {section.title.replace(/^\d+\.\s*/, "")}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <article className="max-w-[48rem] min-w-0">
            {document.meta && (
              <dl data-animate="fade-up" className="mb-10 grid gap-x-8 gap-y-4 border border-line bg-surface p-5 sm:grid-cols-2 md:mb-12 md:p-7">
                {document.meta.map((item) => (
                  <div key={item.label} className={item.value.length > 48 ? "sm:col-span-2" : undefined}>
                    <dt className="text-sm text-ink-soft">{item.label}</dt>
                    <dd className="mt-1 text-base break-words text-ink">{item.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="space-y-9 md:space-y-10">
              {document.sections.map((section) => (
                <Section key={section.id} section={section} selfHref={document.href} />
              ))}
            </div>

            {document.closing && (
              <div className="mt-10 space-y-2 border-t border-line pt-9 md:pt-10">
                {document.closing.map((line) => (
                  <p key={line} className="font-medium text-ink">
                    {line}
                  </p>
                ))}
              </div>
            )}
            {children}
            <p className="mt-10 text-sm text-ink-soft">{legalCopy.copyright}</p>
          </article>
        </div>
      </div>
    </>
  );
}
