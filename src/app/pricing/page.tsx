import { Suspense } from "react";
import { PlansFallback } from "@/components/pricing/PlansFallback";
import { PricingPlans } from "@/components/pricing/PricingPlans";
import { PageHero } from "@/components/ui/PageHero";
import { pricingPage } from "@/data/pricing";
import { pageMetadata } from "@/lib/seo/metadata";
import { getPlans } from "@/lib/plans/queries";
import { pageSchemas, plansSchema } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";

const page = {
  path: "/pricing",
  title: "Mentorle Plus — Pricing",
  description:
    "Compare Mentorle plans: start free in the community, then upgrade to a Mentorle Plus pass for 1:1 mentorship, member discounts and career support.",
};
export const metadata = pageMetadata(page);

export default function PricingPage() {
  const { hero } = pricingPage;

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
        contentOffset="md:pt-[3.75rem]"
      />
      <Suspense fallback={<PlansFallback />}>
        <PricingPlans />
      </Suspense>
      <Suspense fallback={null}>
        <PlansJsonLd />
      </Suspense>
    </>
  );
}

// The plans (admin-managed, cached for minutes) as products with their prices.
async function PlansJsonLd() {
  const plans = await getPlans().catch(() => []);
  return plans.length ? <JsonLd data={plansSchema(plans)} /> : null;
}
