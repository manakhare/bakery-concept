"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart, cartSummary } from "@/store/cart";
import { formatPrice, productImage } from "@/lib/content";
import { brand } from "@/brand/brand.config";
import { AddButton } from "./AddButton";
import { track, toItem } from "@/lib/analytics";

export function CartDrawer() {
  const { lines, fulfilment, open, setOpen, setQty, setFulfilment } = useCart();
  const s = cartSummary(lines, fulfilment);
  const panel = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname, setOpen]);

  useEffect(() => {
    if (!open) return;
    track("view_cart", { currency: brand.currency, value: s.subtotal, items: s.detailed.map((l) => toItem(l.product, l.qty)) });
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const hasCoffee = s.detailed.some((l) => l.product.category === "coffee" || l.product.category === "combos");
  const threshold = brand.ordering.freeDeliveryThreshold;
  const pct = Math.min(100, (s.subtotal / threshold) * 100);

  return (
    <div className={`fixed inset-0 z-[60] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} data-lenis-prevent>
      <div className={`absolute inset-0 bg-espresso/40 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Your box"
        tabIndex={-1}
        inert={!open}
        className={`absolute bottom-0 right-0 flex max-h-[88svh] w-full flex-col rounded-t-[28px] bg-cream outline-none transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] md:top-0 md:max-h-none md:w-[420px] md:rounded-none md:rounded-l-[28px] ${open ? "translate-y-0 shadow-2xl md:translate-x-0" : "translate-y-full md:translate-x-full md:translate-y-0"}`}
      >
        <div className="flex items-center justify-between px-5 pb-3 pt-5">
          <h2 className="display text-2xl font-semibold">Your box {s.count ? <span className="text-cocoa">({s.count})</span> : null}</h2>
          <button type="button" onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full bg-milk text-xl" aria-label="Close">
            ×
          </button>
        </div>

        {/* fulfilment toggle */}
        <div className="mx-5 grid grid-cols-2 rounded-full bg-milk p-1 text-sm font-semibold">
          {(["pickup", "delivery"] as const).map((f) => (
            <button key={f} type="button" onClick={() => setFulfilment(f)} className={`rounded-full py-2 capitalize transition ${fulfilment === f ? "bg-espresso text-milk" : "text-espresso/70"}`} aria-pressed={fulfilment === f}>
              {f === "pickup" ? "Pickup · free" : "Delivery"}
            </button>
          ))}
        </div>

        {fulfilment === "delivery" && s.subtotal > 0 && (
          <div className="mx-5 mt-3">
            <p className="text-xs font-semibold text-cocoa">
              {s.toFreeDelivery > 0 ? `Add ${formatPrice(s.toFreeDelivery)} more for free delivery` : "You’ve unlocked free delivery 🎉"}
            </p>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-dough/60">
              <div className="h-full rounded-full bg-caramel transition-[width] duration-500" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}

        <div className="mt-3 flex-1 overflow-y-auto overscroll-contain px-5">
          {s.detailed.length === 0 ? (
            <div className="py-10 text-center">
              <p className="display text-xl">Your box is empty.</p>
              <p className="mt-2 text-sm text-espresso/70">Start with our bestseller:</p>
              <div className="mt-4 flex justify-center">
                <AddButton slug="gooey-chocolate-cookie-tub" label="Add a Gooey Cookie Tub · $14" name="Gooey Chocolate Cookie Tub" />
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-espresso/10">
              {s.detailed.map((l) => (
                <li key={l.slug} className="flex items-center gap-3 py-3">
                  <img src={productImage(l.slug, "whole")} alt="" width={64} height={64} className="h-16 w-16 rounded-2xl bg-dough/40 object-contain" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{l.product.name}</p>
                    <p className="text-sm text-espresso/65">{formatPrice(l.product.price)}</p>
                  </div>
                  <div className="flex items-center rounded-full bg-milk ring-1 ring-espresso/10">
                    <button type="button" className="grid h-9 w-9 place-items-center text-lg" onClick={() => setQty(l.slug, l.qty - 1)} aria-label={`Remove one ${l.product.name}`}>
                      −
                    </button>
                    <span className="w-6 text-center text-sm font-semibold tabular-nums">{l.qty}</span>
                    <button type="button" className="grid h-9 w-9 place-items-center text-lg" onClick={() => setQty(l.slug, l.qty + 1)} aria-label={`Add one ${l.product.name}`}>
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {s.detailed.length > 0 && !hasCoffee && (
            <div className="my-3 flex items-center gap-3 rounded-2xl bg-milk p-3 ring-1 ring-espresso/5">
              <img src={productImage("brown-sugar-iced-latte", "whole")} alt="" width={48} height={48} className="h-12 w-12 object-contain" />
              <p className="flex-1 text-sm leading-snug">
                <span className="font-semibold">Pair it with an iced latte?</span>
                <span className="block text-espresso/65">Brown Sugar Iced Latte · $5.50</span>
              </p>
              <AddButton slug="brown-sugar-iced-latte" label="Add" compact name="Brown Sugar Iced Latte" />
            </div>
          )}
        </div>

        {s.detailed.length > 0 && (
          <div className="border-t border-espresso/10 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatPrice(s.subtotal)}</dd></div>
              {fulfilment === "delivery" && (
                <div className="flex justify-between"><dt>Delivery</dt><dd className="tabular-nums">{s.delivery ? formatPrice(s.delivery) : "Free"}</dd></div>
              )}
              <div className="flex justify-between pt-1 text-base font-bold"><dt>Total</dt><dd className="tabular-nums">{formatPrice(s.total)}</dd></div>
            </dl>
            <Link
              href="/checkout"
              className="btn btn-accent mt-4 w-full text-base"
              onClick={() => track("begin_checkout", { currency: brand.currency, value: s.total, items: s.detailed.map((l) => toItem(l.product, l.qty)) })}
            >
              Checkout · {formatPrice(s.total)}
            </Link>
            <p className="mt-2 text-center text-xs text-espresso/60">Ready in ~20 min · baked fresh every hour</p>
          </div>
        )}
      </div>
    </div>
  );
}
