import Link from "next/link";
import { policyNoteCopy as copy } from "@/data/payments";

const link = "underline underline-offset-2 transition-colors hover:text-brand-dark";

// "By paying, you agree to our Terms & Conditions and Cancellation and Refund Policy." Under every checkout button;
// `before` changes the lead-in (the pricing page says "By buying a pass, …"). Links open in a new tab so a checkout
// in progress isn't lost.
export function PolicyNote({ before = copy.before, className = "" }: { before?: string; className?: string }) {
  return (
    <span className={className}>
      {before}{" "}
      <Link href={copy.terms.href} target="_blank" className={link}>
        {copy.terms.label}
      </Link>{" "}
      {copy.and}{" "}
      <Link href={copy.refund.href} target="_blank" className={link}>
        {copy.refund.label}
      </Link>
      .
    </span>
  );
}
