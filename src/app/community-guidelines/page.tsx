import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { communityGuidelines } from "@/data/legal";

export const metadata: Metadata = {
  title: "Community Guidelines",
  description: "How the Mentorle community works: respect, professional communication, privacy, authenticity and mentorship etiquette.",
};

export default function CommunityGuidelinesPage() {
  return <LegalPage document={communityGuidelines} />;
}
