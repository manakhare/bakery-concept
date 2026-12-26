import Link from "next/link";
import type { Product } from "@/content/products";
import { formatPrice, productImage } from "@/lib/content";
import { AddButton } from "@/components/cart/AddButton";

/**
 * Mobile-first "order in one tap" rail shown inside the first screen, so the
 * menu and CTAs are visible before any scrolling.
 */
export function QuickRow({ products, title = "Bestsellers" }: { products: Product[]; title?: string }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <p className="eyebrow whitespace-nowrap text-cocoa">{title}</p>
        <a href="#menu" className="text-xs font-semibold text-cocoa underline underline-offset-4">
          Full menu
        </a>
      </div>
      <ul className="rail -mx-5 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-5">
        {products.map((p) => (
          <li key={p.slug} className="flex w-[64%] max-w-[260px] shrink-0 snap-start items-center gap-2.5 rounded-2xl bg-milk/90 p-2 pr-2.5 shadow-tile ring-1 ring-espresso/5">
            <Link href={`/menu/${p.slug}`} className="shrink-0">
              <img src={productImage(p.slug, "whole")} alt={p.name} width={56} height={56} className="h-14 w-14 rounded-xl bg-dough/40 object-contain" />
            </Link>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold leading-tight">{p.name}</p>
              <p className="text-xs text-espresso/65">{formatPrice(p.price)}</p>
            </div>
            <AddButton slug={p.slug} name={p.name} label="" compact className="!min-h-9 !w-9 !px-0" />
          </li>
        ))}
      </ul>
    </div>
  );
}
