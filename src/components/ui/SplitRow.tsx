import type { ReactNode } from "react";

// A section title on the left and its content on the right (About, Contact). Stacked below lg; from xl the content
// column starts at x=800 like the Enterprise offer list. Titles honour line breaks from the data.
// `stickyTitle`: from lg the title stays put (below the fixed header) while the content beside it scrolls past; pair
// it with a `data-animate="steps"` list (its points animate themselves, so the content block doesn't fade in as one).
export function SplitRow({ id, title, children, className = "", stickyTitle = false }: { id: string; title: string; children: ReactNode; className?: string; stickyTitle?: boolean }) {
  return (
    <div className={`grid gap-6 md:gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,36rem)] lg:gap-12 xl:grid-cols-[46.9375rem_1fr] xl:gap-0 ${className}`}>
      <h2
        id={id}
        data-animate="fade-up"
        className={`max-w-[28rem] text-[1.625rem] leading-tight font-medium whitespace-pre-line text-ink md:text-[2rem] xl:pr-16 ${stickyTitle ? "lg:sticky lg:top-32 lg:self-start" : ""}`}
      >
        {title}
      </h2>
      <div data-animate={stickyTitle ? undefined : "fade-up"} className="min-w-0">
        {children}
      </div>
    </div>
  );
}

// Body paragraphs inside a SplitRow: 16px, relaxed, secondary ink; `lead` makes the first one 18px ink.
export function Paragraphs({ items, lead }: { items: string[]; lead?: string }) {
  return (
    <div className="space-y-4">
      {lead && <p className="text-lg leading-relaxed text-ink">{lead}</p>}
      {items.map((text) => (
        <p key={text} className="text-base leading-relaxed text-ink/85">
          {text}
        </p>
      ))}
    </div>
  );
}
