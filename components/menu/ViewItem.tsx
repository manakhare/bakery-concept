"use client";

import { useEffect } from "react";
import { getProduct } from "@/lib/content";
import { track, toItem } from "@/lib/analytics";
import { brand } from "@/brand/brand.config";

/** Fires GA4 view_item once per product page view. */
export function ViewItem({ slug }: { slug: string }) {
  useEffect(() => {
    const p = getProduct(slug);
    if (p) track("view_item", { currency: brand.currency, value: p.price, items: [toItem(p)] });
  }, [slug]);
  return null;
}
