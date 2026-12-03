import { HowToClaim } from "@/components/offers/HowToClaim";
import { OfferDirectory } from "@/components/offers/OfferDirectory";
import { OffersHero } from "@/components/offers/OffersHero";
import { offers, offersPage } from "@/data/offers";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageSchemas } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";

const page = {
  path: "/offers",
  title: offersPage.metaTitle,
  description: offersPage.metaDescription,
};
export const metadata = pageMetadata(page);

// Static: the catalogue is a data file. The directory (search, category tabs, Details dialogs) runs in the browser.
export default function OffersPage() {
  return (
    <>
      <JsonLd data={pageSchemas("CollectionPage", page)} />
      <OffersHero />
      <section aria-labelledby="offers-directory-title" className="bg-surface py-16 md:py-24 lg:py-[8.125rem]">
        {/* For screen readers and search engines: keeps the heading outline h1 → h2 → card h3s (the design has no visible title here). */}
        <h2 id="offers-directory-title" className="sr-only">
          {offersPage.directory.label}
        </h2>
        <div className="container-page">
          <OfferDirectory offers={offers} />
          <p className="mx-auto mt-12 max-w-[42rem] text-center text-sm leading-snug text-ink-soft md:mt-16">{offersPage.note}</p>
        </div>
      </section>
      <HowToClaim />
    </>
  );
}
