// The visitor's analytics-cookie choice, kept in this browser (localStorage). "granted" loads Google Analytics;
// "denied" or no choice yet ("unknown") keeps it off. Components read it with useConsent() (useSyncExternalStore): the
// server render and hydration see "pending", so nothing mismatches and the bar never flashes for returning visitors.
import { useSyncExternalStore } from "react";

export type Consent = "granted" | "denied" | "unknown" | "pending";

const KEY = "mentorle-analytics-consent";
const CHANGE = "mentorle:consent";
const OPEN = "mentorle:consent-open";

function read(): Consent {
  try {
    const value = localStorage.getItem(KEY);
    return value === "granted" || value === "denied" ? value : "unknown";
  } catch {
    return "unknown";
  }
}

export function setConsent(value: "granted" | "denied") {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    // storage blocked: the choice lasts for this page view only
  }
  window.dispatchEvent(new CustomEvent(CHANGE, { detail: value }));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export const useConsent = () => useSyncExternalStore(subscribe, read, () => "pending" as Consent);

// "Cookie preferences" in the footer reopens the bar.
export const openConsent = () => window.dispatchEvent(new Event(OPEN));
export function onConsentOpen(handler: () => void) {
  window.addEventListener(OPEN, handler);
  return () => window.removeEventListener(OPEN, handler);
}

// Withdrawing consent: stop GA for this page view and delete the cookies it set (_ga, _ga_<id>).
export function clearAnalyticsCookies(gaId: string) {
  (window as unknown as Record<string, boolean>)[`ga-disable-${gaId}`] = true;
  const host = location.hostname;
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  for (const name of document.cookie.split(";").map((part) => part.split("=")[0].trim())) {
    if (!name.startsWith("_ga")) continue;
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
  }
}
