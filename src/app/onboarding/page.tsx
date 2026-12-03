import HomePage from "@/app/page";
import { AuthModal } from "@/components/auth/AuthModal";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  path: "/onboarding",
  title: "Complete your profile",
  description: "Set up your Mentorle profile so mentors get to know you.",
  noindex: true,
});

// Direct visit or refresh: the wizard opens over the homepage, like /login and /signup.
export default function OnboardingPage() {
  return (
    <>
      <HomePage />
      <AuthModal mode="onboarding" intercepted={false} />
    </>
  );
}
