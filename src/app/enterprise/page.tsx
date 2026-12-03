import { EnterpriseOffers } from "@/components/enterprise/EnterpriseOffers";
import { PageHero } from "@/components/ui/PageHero";
import { enterprisePage } from "@/data/enterprise";
import { pageMetadata } from "@/lib/seo/metadata";
import { pageSchemas } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";

const page = {
  path: "/enterprise",
  title: "For Universities & Enterprise",
  description:
    "Campus summits, white-label alumni mentoring, employee upskilling and mentor-directory API integrations for universities and companies.",
};
export const metadata = pageMetadata(page);

export default function EnterprisePage() {
  const { hero, audiences, contactCta } = enterprisePage;

  return (
    <>
      <JsonLd data={pageSchemas("WebPage", page)} />
      <PageHero
        title={hero.title}
        subtitle={hero.subtitle}
        background={hero.background}
        primaryCta={hero.primaryCta}
        secondaryCta={hero.secondaryCta}
        subtitleSize="base"
        subtitleWidth="max-w-[35rem]"
        contentOffset="md:pt-[6.25rem]"
      />
      <EnterpriseOffers audiences={audiences} contactCta={contactCta} />
    </>
  );
}
