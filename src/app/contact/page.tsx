import { ContactForm } from "@/components/contact/ContactForm";
import { ContactHelp } from "@/components/contact/ContactHelp";
import { ContactHero } from "@/components/contact/ContactHero";
import { ContactInfo } from "@/components/contact/ContactInfo";
import { contactPage } from "@/data/contact";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageSchemas } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";

const page = {
  path: "/contact",
  title: contactPage.meta.title,
  description: contactPage.meta.description,
};
export const metadata = pageMetadata(page);

// Dark band, then the form beside the contact details on dots (a hairline between them from lg), then
// "How can we help?" on grey.
export default function ContactPage() {
  return (
    <>
      <JsonLd data={pageSchemas("ContactPage", page)} />
      <ContactHero />
      <section aria-label="Write to Mentorle" className="bg-dots py-16 md:py-24 lg:py-[8.125rem]">
        <div className="container-page grid gap-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-0 xl:grid-cols-[minmax(0,1fr)_25.625rem]">
          <div data-animate="fade-up" className="min-w-0 lg:pr-12 xl:pr-20">
            <ContactForm />
          </div>
          <div data-animate="fade-up" className="border-t border-line pt-14 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12 xl:pl-16">
            <ContactInfo />
          </div>
        </div>
      </section>
      <ContactHelp />
    </>
  );
}
