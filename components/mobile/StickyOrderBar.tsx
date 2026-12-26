"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart, cartSummary, useUi } from "@/store/cart";
import { formatPrice } from "@/lib/content";

/** Thumb-zone order bar for phones. Always one tap from the menu or the cart. */
export function StickyOrderBar() {
  const { lines, fulfilment, setOpen, lastAdded } = useCart();
  const ready = useUi((s) => s.ready);
  const pathname = usePathname();
  const s = cartSummary(lines, fulfilment);
  if (pathname.startsWith("/checkout")) return null;

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-500 md:hidden ${ready ? "translate-y-0" : "translate-y-full"}`}
    >
      <div className="flex items-center gap-2 rounded-full bg-espresso p-1.5 pl-5 text-milk shadow-[0_18px_40px_-12px_rgb(36_22_14/0.7)]">
        {s.count > 0 ? (
          <>
            <p key={lastAdded ?? "x"} className="flex-1 text-sm animate-[shake_.35s_ease-in-out]">
              <span className="font-semibold">{s.count} in your box</span>
              <span className="text-milk/70"> · {formatPrice(s.subtotal)}</span>
            </p>
            <button type="button" onClick={() => setOpen(true)} className="btn btn-accent min-h-11 px-5 text-sm">
              View box
            </button>
          </>
        ) : (
          <>
            <p className="flex-1 text-sm">
              <span className="font-semibold">Warm cookies</span>
              <span className="text-milk/70"> · ready in 20 min</span>
            </p>
            <Link href="/#menu" className="btn btn-accent min-h-11 px-5 text-sm">
              Order now
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
