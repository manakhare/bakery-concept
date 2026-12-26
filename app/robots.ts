import type { MetadataRoute } from "next";
import { brand } from "@/brand/brand.config";

/** AI / answer-engine crawlers. Allowed by default so the bakery can be cited in AI answers. */
const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot-Extended", "CCBot"];

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/checkout"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: AI_BOTS, ...(brand.seo.allowAiCrawlers ? { allow: "/", disallow } : { disallow: "/" }) },
    ],
    sitemap: new URL("/sitemap.xml", brand.siteUrl).toString(),
    host: brand.siteUrl,
  };
}
