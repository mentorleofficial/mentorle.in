"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";
import { outlineButtonClasses } from "@/components/forms/fields";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { consentCopy as copy } from "@/data/consent";
import { GA_ID } from "@/lib/analytics";
import { clearAnalyticsCookies, onConsentOpen, openConsent, setConsent, useConsent } from "@/lib/consent";

// Google Analytics behind a consent bar (DPDP Act: analytics cookies only with the visitor's permission). Without
// NEXT_PUBLIC_GA_ID (local, previews) it renders nothing. The bar uses the account page's save-bar look: pinned
// to the bottom on `surface` with a #cbcbcb hairline, text left, outline + brand buttons right. It sits under
// dialogs (z-100) and over the header (z-50). It appears after hydration only, so returning visitors who already
// chose never see it flash.
export function CookieConsent() {
  const consent = useConsent();
  const [reopened, setReopened] = useState(false);
  useEffect(() => onConsentOpen(() => setReopened(true)), []);

  if (!GA_ID) return null;

  const choose = (value: "granted" | "denied") => {
    if (value === "denied" && consent === "granted") {
      window.gtag?.("consent", "update", { analytics_storage: "denied" });
      clearAnalyticsCookies(GA_ID);
    }
    if (value === "granted" && window.gtag) {
      // Allowed again after withdrawing in this page view: gtag.js is already loaded, so switch it back on.
      (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = false;
      window.gtag("consent", "update", { analytics_storage: "granted" });
    }
    setConsent(value);
    setReopened(false);
  };

  return (
    <>
      {consent === "granted" && <GoogleAnalytics id={GA_ID} />}
      {(consent === "unknown" || reopened) && (
        <section
          aria-label={copy.label}
          className="fixed inset-x-0 bottom-0 z-[90] animate-[auth-step-in_200ms_ease-out] border-t border-[#cbcbcb] bg-surface py-4 motion-reduce:animate-none"
        >
          <div className="container-page flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-8">
            <p className="max-w-[46rem] text-sm leading-snug text-ink">
              {copy.body}{" "}
              <Link href={copy.policy.href} className="underline underline-offset-2 hover:text-brand">
                {copy.policy.label}
              </Link>
            </p>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={() => choose("denied")} className={outlineButtonClasses("flex-1 md:flex-none")}>
                {copy.decline}
              </button>
              <button type="button" onClick={() => choose("granted")} className={buttonClasses("brand", "flex-1 md:flex-none")}>
                {copy.accept}
              </button>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

// gtag.js, loaded only once analytics are allowed. Ads features stay off; page views (also on client navigations)
// come from GA4's enhanced measurement.
function GoogleAnalytics({ id }: { id: string }) {
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;window['ga-disable-${id}']=false;gtag('js',new Date());gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});gtag('config','${id}',{allow_google_signals:false,allow_ad_personalization_signals:false});`}
      </Script>
    </>
  );
}

// The footer's legal row item that reopens the bar, to change or withdraw the choice. Hidden when analytics aren't set
// up. Same look as the legal links beside it.
export function CookiePreferencesItem() {
  if (!GA_ID) return null;
  return (
    <li className="flex items-center gap-3">
      <span aria-hidden className="h-3 w-px bg-white/50" />
      <button type="button" onClick={openConsent} className="text-white/80 hover:text-white hover:underline">
        {copy.preferences}
      </button>
    </li>
  );
}
