import { LegalPage } from "@/components/legal/LegalPage";
import { termsAndConditions } from "@/data/legal";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  path: "/terms",
  title: "Terms & Conditions",
  description: "The terms for using Mentorle: accounts, platform use, mentor profiles, bookings, payments and limitations.",
});

export default function TermsPage() {
  return <LegalPage document={termsAndConditions} />;
}
