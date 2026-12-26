"use client";

import { useCallback } from "react";
import { useCart } from "@/store/cart";
import { track, toItem } from "@/lib/analytics";
import { brand } from "@/brand/brand.config";
import { getProduct } from "@/lib/content";

/** Adds to cart, fires add_to_cart, and optionally opens the drawer. */
export function useAddToCart() {
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  return useCallback(
    (slug: string, opts: { qty?: number; openDrawer?: boolean } = {}) => {
      const p = getProduct(slug);
      if (!p) return;
      const qty = opts.qty ?? 1;
      add(slug, qty);
      track("add_to_cart", { currency: brand.currency, value: p.price * qty, items: [toItem(p, qty)] });
      if (opts.openDrawer) setOpen(true);
    },
    [add, setOpen],
  );
}
