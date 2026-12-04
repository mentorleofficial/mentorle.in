import { LegalPage } from "@/components/legal/LegalPage";
import { mentorTerms } from "@/data/legal";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  path: "/mentor-terms",
  title: "Mentor Terms & Conditions",
  description: "The terms for mentors on Mentorle: onboarding, profile accuracy, session delivery, payments, cancellations and conduct.",
});

export default function MentorTermsPage() {
  return <LegalPage document={mentorTerms} />;
}
