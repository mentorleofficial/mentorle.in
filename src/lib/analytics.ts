// Google Analytics 4. Set NEXT_PUBLIC_GA_ID (G-XXXXXXXXXX) in the production environment only; without it, or on
// preview deployments, nothing loads and track() does nothing. GA itself loads only after the visitor allows
// analytics cookies (src/components/consent/CookieConsent.tsx), so track() is also a no-op until then.
//
// Page views (including client-side navigations) are GA4's automatic enhanced measurement, as are outbound clicks
// (e.g. "Apply as a mentor" on the platform). Key events are sent with track(); their names follow GA4's
// recommended events where one exists, so they show up in GA's standard reports.

const id = process.env.NEXT_PUBLIC_GA_ID?.trim() ?? "";
// On Vercel, NEXT_PUBLIC_VERCEL_ENV is "preview" for preview deployments: never track those.
const env = process.env.NEXT_PUBLIC_VERCEL_ENV ?? "production";

export const GA_ID = /^G-[A-Z0-9]+$/.test(id) && env === "production" && process.env.NODE_ENV === "production" ? id : "";

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    gtag?: Gtag;
    dataLayer?: unknown[];
  }
}

export type AnalyticsEvent =
  | { name: "sign_up"; params: { method: "email" | "event" } }
  | { name: "login"; params: { method: "email" } }
  | { name: "book_session"; params: { mentor?: string; price: number; with_plan?: boolean; sessions?: number } }
  | { name: "event_register"; params: { event: string } }
  | { name: "purchase"; params: { transaction_id: string; value: number; currency: "INR"; item_category: string } }
  | { name: "generate_lead"; params: { lead_source: "contact_form" | "speaker_request"; enquiry?: string } };

export function track({ name, params }: AnalyticsEvent) {
  if (!GA_ID || typeof window === "undefined") return;
  try {
    window.gtag?.("event", name, params);
  } catch {
    // analytics must never break the page
  }
}
