import HomePage from "@/app/page";
import { AuthModal } from "@/components/auth/AuthModal";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  path: "/reset-password",
  title: "Reset password",
  description: "Choose a new password for your Mentorle account.",
  noindex: true,
});

// Opened from the "Reset Password" button in the reset email (always a direct visit), over the homepage.
export default function ResetPasswordPage() {
  return (
    <>
      <HomePage />
      <AuthModal mode="reset" intercepted={false} />
    </>
  );
}
