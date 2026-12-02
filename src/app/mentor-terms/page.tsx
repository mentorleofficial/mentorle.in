import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { mentorTerms } from "@/data/legal";

export const metadata: Metadata = {
  title: "Mentor Terms & Conditions",
  description: "The terms for mentors on Mentorle: onboarding, profile accuracy, session delivery, payments, cancellations and conduct.",
};

export default function MentorTermsPage() {
  return <LegalPage document={mentorTerms} />;
}
