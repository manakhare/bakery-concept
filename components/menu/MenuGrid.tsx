"use client";

import { useState } from "react";
import type { Category, Product } from "@/content/products";

type Props = {
  categories: { id: Category; label: string }[];
  products: Product[];
  /** Server-rendered cards keyed by slug, so cards stay server components. */
  cards: Record<string, React.ReactNode>;
};

/** Category filter chips over a server-rendered grid (all items are in the HTML for SEO). */
export function MenuGrid({ categories, products, cards }: Props) {
  const [active, setActive] = useState<Category | "all">("all");
  const tabs = [{ id: "all" as const, label: "All" }, ...categories];
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter the menu">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={active === t.id}
            onClick={() => setActive(t.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${active === t.id ? "bg-espresso text-milk" : "bg-milk text-espresso ring-1 ring-espresso/10 hover:bg-dough/50"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="product-grid mt-6">
        {products.map((p) => (
          <div key={p.slug} className={active === "all" || p.category === active ? "contents" : "hidden"}>
            {cards[p.slug]}
          </div>
        ))}
      </div>
    </div>
  );
}
