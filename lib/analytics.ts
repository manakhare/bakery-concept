"use client";

/**
 * Thin analytics layer. Uses GA4's recommended e-commerce event names so the
 * same funnel (view_item → add_to_cart → begin_checkout → purchase) can be
 * compared across client sites. Works with gtag, GTM's dataLayer, or neither.
 */
type Item = { item_id: string; item_name: string; price: number; quantity?: number; item_category?: string };
type Params = Record<string, unknown> & { items?: Item[]; value?: number; currency?: string };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function track(event: "view_item" | "add_to_cart" | "remove_from_cart" | "view_cart" | "begin_checkout" | "add_payment_info" | "purchase" | "select_item" | "break_cookie" | "tilt_enabled", params: Params = {}) {
  if (typeof window === "undefined") return;
  if (window.gtag) window.gtag("event", event, params);
  else if (window.dataLayer) window.dataLayer.push({ event, ...params });
  if (process.env.NODE_ENV !== "production") console.debug("[analytics]", event, params);
}

export const toItem = (p: { slug: string; name: string; price: number; category: string }, quantity = 1): Item => ({
  item_id: p.slug,
  item_name: p.name,
  price: p.price,
  quantity,
  item_category: p.category,
});
