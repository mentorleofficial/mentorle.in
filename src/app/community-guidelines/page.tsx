import { LegalPage } from "@/components/legal/LegalPage";
import { communityGuidelines } from "@/data/legal";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  path: "/community-guidelines",
  title: "Community Guidelines",
  description: "How the Mentorle community works: respect, professional communication, privacy, authenticity and mentorship etiquette.",
});

export default function CommunityGuidelinesPage() {
  return <LegalPage document={communityGuidelines} />;
}
