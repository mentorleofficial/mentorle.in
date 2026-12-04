import { company } from "@/data/site";

// The legal and policy pages, word for word from the client's documents ("Mentorle _ The builder network & career
// launchpad…" PDF, received 2026-12-01; all effective 26 November 2026). Legal wording isn't edited here, including
// the company name as the documents spell it ("Altiora Edtech Learning (OPC) Private Limited"); the rest of the site
// keeps `company.legalName` (user decision, 2026-12-01). One file per document; rendered by components/legal/LegalPage.

export type LegalTable = { columns: string[]; rows: string[][] };

// A section's content in reading order: paragraphs, bullet lists, numbered lists, sub-headings ("A. Personal and
// Account Information") and tables.
export type LegalBlock = { p: string } | { ul: string[] } | { ol: string[] } | { h3: string } | { table: LegalTable };

export type LegalSection = {
  id: string; // anchor for the "On this page" list
  title: string;
  blocks: LegalBlock[];
};

export type LegalDocument = {
  href: string; // its own page, so mentions of it inside the text aren't linked to itself
  title: string;
  subtitle?: string;
  effectiveDate?: string;
  lastUpdated?: string;
  meta?: { label: string; value: string }[];
  sections: LegalSection[];
  closing?: string[]; // bold closing lines
};

export const legalCopy = {
  eyebrow: "Legal",
  effective: "Effective",
  lastUpdated: "Last updated",
  onThisPage: "On this page",
  copyright: `© ${company.copyrightYear} ${company.legalName} (CIN: ${company.cin}). All rights reserved. By Mentorle.`,
};

// Every policy page, for cross-links: a mention of one document inside another links to it. Longest names first so
// "Mentor Terms & Conditions" wins over "Terms & Conditions".
export const LEGAL_PAGES = [
  { href: "/cancellation-and-refund-policy", names: ["Cancellation and Refund Policy"] },
  { href: "/mentor-terms", names: ["Mentor Terms & Conditions", "Mentor Terms"] },
  { href: "/community-guidelines", names: ["Mentorle Community Guidelines", "Community Guidelines"] },
  { href: "/privacy", names: ["Mentorle Privacy Policy", "Privacy Policy"] },
  { href: "/terms", names: ["platform Terms & Conditions", "Terms & Conditions"] },
] as const;

// The contact block shared by the documents (as they write it).
export const DOC_COMPANY = "Altiora Edtech Learning (OPC) Private Limited";
export const DOC_OFFICE = "MOH. Sukhiabad, Near Baba Balak Nath Mandir, Hoshiarpur, Punjab – 146001, India.";
export const docFacts = (extra: { label: string; value: string }[] = []) => [
  { label: "Legal Entity", value: DOC_COMPANY },
  { label: "Platform", value: "Mentorle" },
  { label: "Website", value: "https://mentorle.in" },
  { label: "Email", value: "support@mentorle.in" },
  { label: "Phone", value: "+91 9888409232" },
  ...extra,
  { label: "Registered Office", value: DOC_OFFICE },
];

export const TAGLINE = "Mentorle – Right Connections. Real Opportunities.";
