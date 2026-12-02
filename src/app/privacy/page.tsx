import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { privacyPolicy } from "@/data/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Mentorle collects, uses, stores, shares and protects personal information, and the choices and rights you have.",
};

export default function PrivacyPage() {
  return <LegalPage document={privacyPolicy} />;
}
