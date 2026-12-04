import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Manrope } from "next/font/google";
import Script from "next/script";
import { Suspense } from "react";
import { ProfilePrompt } from "@/components/event/ProfilePrompt";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ScrollAnimations } from "@/components/motion/ScrollAnimations";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { CookieConsent } from "@/components/consent/CookieConsent";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_NAME, seo } from "@/data/seo";
import { SITE_URL } from "@/data/site";
import { siteSchema } from "@/lib/seo/schema";
import { AuthProvider } from "@/lib/auth/AuthProvider";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

// Defaults for every page. Each page sets its own title, description, canonical URL and social preview through
// pageMetadata() (src/lib/seo/metadata.ts); these cover anything that doesn't (the not-found page). metadataBase makes
// canonical links and preview images absolute. Search Console: verify the domain with a DNS TXT record (preferred),
// or set NEXT_PUBLIC_GSC_VERIFICATION to the HTML-tag code.
const gscVerification = process.env.NEXT_PUBLIC_GSC_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: seo.defaultTitle, template: `%s | ${SITE_NAME}` },
  description: seo.description,
  applicationName: SITE_NAME,
  openGraph: { type: "website", siteName: SITE_NAME, locale: seo.locale, title: seo.defaultTitle, description: seo.description, images: [seo.image] },
  twitter: { card: "summary_large_image", title: seo.defaultTitle, description: seo.description, images: [seo.image] },
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }] },
  ...(gscVerification ? { verification: { google: gscVerification } } : {}),
};

export default function RootLayout({ children, auth }: LayoutProps<"/">) {
  return (
    <html lang={seo.language} className={`${manrope.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col font-sans">
        <JsonLd data={siteSchema()} />
        {/* Adds .js-motion before paint so GSAP can reveal without a flash (skipped for reduced motion). */}
        <Script src="/motion-bootstrap.js" strategy="beforeInteractive" />
        <AuthProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          {auth}
          {/* After an event-mode quick signup only; uses usePathname(), hence Suspense. */}
          <Suspense fallback={null}>
            <ProfilePrompt />
          </Suspense>
        </AuthProvider>
        {/* usePathname() is URL data on dynamic routes (/events/[slug]); Cache Components needs it inside Suspense.
            It renders nothing, so the fallback is empty. */}
        <Suspense fallback={null}>
          <ScrollAnimations />
        </Suspense>
        <SmoothScroll />
        {/* Vercel Web Analytics: page views, cookie-free. Only on Vercel builds (VERCEL is set there), since its script
            exists only on Vercel and would 404 on every page elsewhere. It reads the route, hence Suspense. */}
        {/* Google Analytics, only after the visitor allows analytics cookies (renders nothing without NEXT_PUBLIC_GA_ID). */}
        <CookieConsent />
        {process.env.VERCEL && (
          <Suspense fallback={null}>
            <Analytics debug={false} />
          </Suspense>
        )}
      </body>
    </html>
  );
}
