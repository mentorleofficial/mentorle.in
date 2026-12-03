import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/site";
import { PRIVATE_ROUTES } from "@/lib/seo/routes";

// Search engines index the public pages; signed-in pages, checkout returns, the event-mode live page, the Huptle
// handoff and the API are kept out (src/lib/seo/routes.ts, shared with the sitemap).
//
// AI crawlers are welcome (more visibility in ChatGPT, Perplexity, Gemini, Claude and Google's AI answers): both the
// answer-engine crawlers that fetch pages to cite them and the training crawlers. They're listed by name so the
// choice is visible and easy to change: to opt out of AI training, move the training group to `disallow: "/"`.
// A crawler that matches a named group ignores the "*" group, so each group repeats the private routes.
const ANSWER_ENGINES = ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "Claude-SearchBot", "Claude-User", "DuckAssistBot"];
const AI_TRAINING = ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot", "meta-externalagent"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE_ROUTES },
      { userAgent: ANSWER_ENGINES, allow: "/", disallow: PRIVATE_ROUTES },
      { userAgent: AI_TRAINING, allow: "/", disallow: PRIVATE_ROUTES },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
