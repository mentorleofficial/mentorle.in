// Routes that have a page. Add a route here when its page is built; links to anything else
// skip Next's prefetch, which would otherwise log a 404 in the console for every visible link.
export const BUILT_ROUTES = new Set(["/", "/mentors", "/pricing", "/speaker-hub", "/become-a-mentor", "/events", "/enterprise", "/community", "/login", "/signup", "/forgot-password", "/reset-password", "/onboarding", "/privacy", "/terms", "/sessions", "/invites", "/account", "/payments/status", "/live", "/speaker-hub/request", "/offers", "/books", "/orders", "/about", "/contact", "/mentor-terms", "/cancellation-and-refund-policy", "/community-guidelines"]);

// Dynamic routes whose pages exist for every slug (/events/<slug>, /mentors/<slug>, /books/<slug>).
const BUILT_PREFIXES = ["/events/", "/mentors/", "/jobs/", "/books/"];

export const isBuiltRoute = (href: string) => {
  if (!href.startsWith("/")) return true;
  const path = href.split(/[?#]/)[0] || "/";
  return BUILT_ROUTES.has(path) || BUILT_PREFIXES.some((prefix) => path.startsWith(prefix));
};

// Built pages that aren't prefetched: About and Contact are linked from every page's footer but rarely visited, and
// their hero photos load eagerly (their LCP), which a prefetch would turn into unused preloads on every page.
const NO_PREFETCH = new Set(["/about", "/contact"]);

export const prefetchFor = (href: string) => (isBuiltRoute(href) && !NO_PREFETCH.has(href.split(/[?#]/)[0] || "/") ? undefined : false);

// Routes that open as a modal over the current page on a soft navigation (the @auth intercepting routes). The page
// behind doesn't change, so page-level effects (scroll animations) must not restart for them.
const MODAL_ROUTES = new Set(["/login", "/signup", "/forgot-password", "/onboarding", "/speaker-hub/request"]);
export const isModalRoute = (path: string) => MODAL_ROUTES.has(path) || /^\/books\/[^/]+$/.test(path);
