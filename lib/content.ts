/**
 * Content adapter. Components import content only through this module, so a
 * headless CMS (Sanity, Contentful, Shopify…) can replace the local files per
 * client by re-implementing these functions.
 */
import { brand } from "@/brand/brand.config";
import { categories, featuredSlugs, products, type Category, type Product } from "@/content/products";
import { scenes } from "@/content/scenes";
import { faqs } from "@/content/faqs";
import { craftSteps, deliveryAreas, journal, people, ratingSummary, reviews } from "@/content/site";

export { brand, categories, scenes, faqs, craftSteps, deliveryAreas, journal, people, ratingSummary, reviews };
export type { Product, Category };

export const getProducts = () => products;
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getProductsByCategory = (c: Category) => products.filter((p) => p.category === c);
export const getFeatured = () => featuredSlugs.map((s) => getProduct(s)).filter(Boolean) as Product[];
export const getPairings = (p: Product) => (p.pairsWith ?? []).map((s) => getProduct(s)).filter(Boolean) as Product[];
export const getArea = (slug: string) => deliveryAreas.find((a) => a.slug === slug);
export const getPost = (slug: string) => journal.find((j) => j.slug === slug);

export const productImage = (slug: string, layer: "whole" | "center") => `/menu/${slug}/${layer}.webp`;

export function formatPrice(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: brand.currency }).format(n);
}

export const absoluteUrl = (path = "/") => new URL(path, brand.siteUrl).toString();

const dayNames: Record<string, string> = { Mo: "Monday", Tu: "Tuesday", We: "Wednesday", Th: "Thursday", Fr: "Friday", Sa: "Saturday", Su: "Sunday" };
export const dayName = (d: string) => dayNames[d] ?? d;

export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = ((h + 11) % 12) + 1;
  return m ? `${h12}:${String(m).padStart(2, "0")}${suffix}` : `${h12}${suffix}`;
}

export const fullAddress = () => {
  const c = brand.contact;
  return `${c.street}, ${c.locality}, ${c.region} ${c.postalCode}`;
};
