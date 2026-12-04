"use client";

import { SplitRow } from "@/components/ui/SplitRow";
import { contactPage, ENQUIRY_TYPES } from "@/data/contact";
import { chooseEnquiry } from "@/lib/contact/form";

const { help, form } = contactPage;

// "How can we help?" on grey: a hairline list of the enquiry types. Each row picks its type in the form above and
// scrolls back up to it (the link target keeps it working before the page has hydrated).
export function ContactHelp() {
  return (
    <section aria-labelledby="help-title" className="bg-surface py-16 md:py-24 lg:py-[8.125rem]">
      <div className="container-page">
        <SplitRow id="help-title" title={help.title}>
          <ul className="divide-y divide-[#cbcbcb]">
            {ENQUIRY_TYPES.map((type) => (
              <li key={type.value} className="py-1 first:pt-0 last:pb-0">
                <a
                  href={`#${form.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    chooseEnquiry(type.value);
                  }}
                  className="group flex items-start gap-6 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-medium text-ink transition-colors group-hover:text-brand-dark md:text-xl">{type.label}</span>
                    <span className="mt-2 block text-base leading-relaxed text-ink/85">{type.description}</span>
                  </span>
                  <span aria-hidden className="mt-1 text-xl text-brand transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </SplitRow>
      </div>
    </section>
  );
}
