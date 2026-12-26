import Link from "next/link";
import type { Product } from "@/content/products";
import { formatPrice } from "@/lib/content";
import { BreakableCookie } from "./BreakableCookie";
import { AddButton } from "@/components/cart/AddButton";

type Tone = "dark" | "accent" | "light";

export const badgeTone = (b: string): Tone => (b === "Bestseller" ? "accent" : b === "Save $" ? "light" : "dark");

/** Small sentence-case pill; sits below the product image, never on top of it. */
export function Badge({ children, tone = "dark" }: { children: React.ReactNode; tone?: Tone }) {
  const cls =
    tone === "accent"
      ? "bg-accent/12 text-[#a8401c] ring-accent/25"
      : tone === "light"
        ? "bg-pistachio/20 text-espresso ring-pistachio/40"
        : "bg-espresso/[0.06] text-espresso/80 ring-espresso/10";
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold leading-4 ring-1 ring-inset ${cls}`}>
      {children}
    </span>
  );
}

export function Badges({ items, className = "" }: { items?: string[]; className?: string }) {
  if (!items?.length) return null;
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`} aria-label="Highlights">
      {items.map((b) => (
        <li key={b}>
          <Badge tone={badgeTone(b)}>{b}</Badge>
        </li>
      ))}
    </ul>
  );
}

export function ProductCard({ product, headingLevel = "h3" }: { product: Product; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const href = `/menu/${product.slug}`;
  return (
    <article data-reveal="tile" className="@container group relative flex h-full min-w-0 flex-col rounded-[28px] bg-milk p-2.5 shadow-tile ring-1 ring-espresso/5 transition-shadow hover:shadow-tile-lift sm:p-3">
      <div className="relative rounded-[22px] bg-gradient-to-b from-dough/40 to-cream">
        <BreakableCookie product={product} href={href} />
      </div>

      <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3 sm:px-2 sm:pb-2">
        <Badges items={product.badges} className="mb-2" />
        <H className="display text-[clamp(1.25rem,6.5cqi,1.6rem)] font-semibold leading-tight text-balance">
          <Link href={href} className="decoration-caramel underline-offset-4 hover:underline">
            {product.name}
          </Link>
        </H>
        <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-espresso/70">{product.summary}</p>

        <div className="mt-auto flex flex-col gap-3 pt-4 @[19rem]:flex-row @[19rem]:items-center @[19rem]:justify-between">
          <p className="flex items-baseline gap-2 leading-tight @[19rem]:block">
            <span className="text-lg font-bold tabular-nums">{formatPrice(product.price)}</span>
            <span className="text-xs text-espresso/60 @[19rem]:block">{product.size}</span>
          </p>
          <AddButton slug={product.slug} name={product.name} compact className="w-full @[19rem]:w-auto" />
        </div>
      </div>
    </article>
  );
}
