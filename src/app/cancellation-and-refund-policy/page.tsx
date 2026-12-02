import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { refundPolicy } from "@/data/legal";

export const metadata: Metadata = {
  title: "Cancellation and Refund Policy",
  description: "How cancellations and refunds work for Mentorle mentorship sessions, memberships, workshops and other paid services.",
};

export default function RefundPolicyPage() {
  return <LegalPage document={refundPolicy} />;
}
