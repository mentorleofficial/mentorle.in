// The cookie consent bar (src/components/consent/CookieConsent.tsx). It only appears when Google Analytics is set up
// (NEXT_PUBLIC_GA_ID); the site's own cookies (sign-in) are essential and don't need consent.
export const consentCopy = {
  label: "Cookie consent",
  body: "We'd like to use Google Analytics cookies to understand how Mentorle is used and improve it. They're only set if you allow them.",
  policy: { label: "Privacy Policy", href: "/privacy#cookies" },
  accept: "Allow analytics",
  decline: "No thanks",
  // Footer link that reopens the bar, so a choice can be changed or withdrawn at any time.
  preferences: "Cookie preferences",
};
