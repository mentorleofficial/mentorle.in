import Link from "next/link";
import { contactPage } from "@/data/contact";

const { info } = contactPage;

// The details column beside the form: company, website, registered office, then the social links.
export function ContactInfo() {
  return (
    <div>
      <h2 className="text-[1.625rem] leading-tight font-medium text-ink md:text-[2rem]">{info.title}</h2>
      <dl className="mt-8 space-y-6">
        {info.rows.map((row) => (
          <div key={row.label}>
            <dt className="text-sm font-medium text-ink">{row.label}</dt>
            <dd className="mt-1 text-base leading-relaxed text-ink/85">
              {row.href ? (
                <Link href={row.href} className="underline decoration-ink/30 underline-offset-4 transition-colors hover:text-brand-dark hover:decoration-brand-dark">
                  {row.value}
                </Link>
              ) : (
                row.value
              )}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-10 border-t border-line pt-10">
        <h3 className="text-xl font-medium text-ink lg:text-2xl">{info.socialTitle}</h3>
        <p className="mt-3 text-base leading-relaxed text-ink/85">{info.socialText}</p>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
          {info.social.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-base text-brand-dark transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                {link.label}
                <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
