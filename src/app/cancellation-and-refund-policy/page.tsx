import { LegalPage } from "@/components/legal/LegalPage";
import { refundPolicy } from "@/data/legal";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  path: "/cancellation-and-refund-policy",
  title: "Cancellation and Refund Policy",
  description: "How cancellations and refunds work for Mentorle mentorship sessions, memberships, workshops and other paid services.",
});

export default function RefundPolicyPage() {
  return <LegalPage document={refundPolicy} />;
}
