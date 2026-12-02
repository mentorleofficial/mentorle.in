import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { termsAndConditions } from "@/data/legal";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms for using Mentorle: accounts, platform use, mentor profiles, bookings, payments and limitations.",
};

export default function TermsPage() {
  return <LegalPage document={termsAndConditions} />;
}
