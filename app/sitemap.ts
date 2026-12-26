import type { MetadataRoute } from "next";
import { absoluteUrl, deliveryAreas, getProducts, journal, productImage } from "@/lib/content";

/** Bump when content changes (a fixed date keeps the route fully static). */
const CONTENT_UPDATED = "2026-12-07";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number, changeFrequency: "daily" | "weekly" | "monthly" = "weekly", images?: string[]) => ({
    url: absoluteUrl(path),
    lastModified: CONTENT_UPDATED,
    changeFrequency,
    priority,
    ...(images ? { images } : {}),
  });
  return [
    page("/", 1, "daily"),
    page("/menu", 0.9, "daily"),
    ...getProducts().map((p) => page(`/menu/${p.slug}`, 0.8, "weekly", [absoluteUrl(productImage(p.slug, "whole"))])),
    page("/visit", 0.8, "monthly"),
    ...deliveryAreas.map((a) => page(`/locations/${a.slug}`, 0.7, "monthly")),
    page("/faq", 0.7, "monthly"),
    page("/about", 0.6, "monthly"),
    page("/journal", 0.6, "weekly"),
    ...journal.map((j) => ({ ...page(`/journal/${j.slug}`, 0.6, "monthly"), lastModified: j.date })),
  ];
}
