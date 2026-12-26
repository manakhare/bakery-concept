"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { brand } from "@/brand/brand.config";
import { products, type Product } from "@/content/products";

export type Line = { slug: string; qty: number };
export type Fulfilment = "pickup" | "delivery";

type CartState = {
  lines: Line[];
  fulfilment: Fulfilment;
  slot: string;
  open: boolean;
  /** Slug of the last item added, used for the "added" toast/pulse. */
  lastAdded: string | null;
  add: (slug: string, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
  setFulfilment: (f: Fulfilment) => void;
  setSlot: (slot: string) => void;
};

const bySlug = new Map(products.map((p) => [p.slug, p]));

/** Saved carts can be old, edited or corrupt: keep only lines we can sell. */
function readSaved(saved: unknown): Partial<Pick<CartState, "lines" | "fulfilment">> {
  const s = (saved ?? {}) as { lines?: unknown; fulfilment?: unknown };
  const lines = (Array.isArray(s.lines) ? s.lines : []).filter(
    (l): l is Line => bySlug.has(l?.slug) && Number.isInteger(l.qty) && l.qty >= 1 && l.qty <= 99,
  );
  return { lines, fulfilment: s.fulfilment === "delivery" ? "delivery" : "pickup" };
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      fulfilment: "pickup",
      slot: "",
      open: false,
      lastAdded: null,
      add: (slug, qty = 1) =>
        set((s) => {
          const found = s.lines.find((l) => l.slug === slug);
          const lines = found
            ? s.lines.map((l) => (l.slug === slug ? { ...l, qty: Math.min(99, l.qty + qty) } : l))
            : [...s.lines, { slug, qty }];
          return { lines, lastAdded: slug };
        }),
      setQty: (slug, qty) =>
        set((s) => ({ lines: qty <= 0 ? s.lines.filter((l) => l.slug !== slug) : s.lines.map((l) => (l.slug === slug ? { ...l, qty: Math.min(99, qty) } : l)) })),
      remove: (slug) => set((s) => ({ lines: s.lines.filter((l) => l.slug !== slug) })),
      clear: () => set({ lines: [], slot: "" }),
      setOpen: (open) => set({ open }),
      setFulfilment: (fulfilment) => set({ fulfilment }),
      setSlot: (slot) => set({ slot }),
    }),
    {
      name: "gg-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines, fulfilment: s.fulfilment }),
      merge: (saved, current) => ({ ...current, ...readSaved(saved) }),
      skipHydration: true,
    },
  ),
);

export type DetailedLine = Line & { product: Product; total: number };

export function cartSummary(lines: Line[], fulfilment: Fulfilment) {
  const detailed: DetailedLine[] = lines
    .map((l) => {
      const product = bySlug.get(l.slug);
      return product ? { ...l, product, total: product.price * l.qty } : null;
    })
    .filter(Boolean) as DetailedLine[];
  const count = detailed.reduce((n, l) => n + l.qty, 0);
  const subtotal = detailed.reduce((n, l) => n + l.total, 0);
  const { freeDeliveryThreshold, deliveryFee } = brand.ordering;
  const delivery = fulfilment === "delivery" && subtotal > 0 && subtotal < freeDeliveryThreshold ? deliveryFee : 0;
  const toFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);
  return { detailed, count, subtotal, delivery, total: subtotal + delivery, toFreeDelivery };
}

/** UI state that isn't persisted. */
type UiState = {
  ready: boolean;
  progress: number;
  setReady: (r: boolean) => void;
  setProgress: (p: number) => void;
};
export const useUi = create<UiState>()((set) => ({
  ready: false,
  progress: 0,
  setReady: (ready) => set({ ready }),
  setProgress: (progress) => set({ progress }),
}));
