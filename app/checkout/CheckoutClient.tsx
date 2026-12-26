"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart, cartSummary } from "@/store/cart";
import { brand } from "@/brand/brand.config";
import { formatPrice, productImage } from "@/lib/content";
import { placeOrder } from "@/lib/checkout";
import { track, toItem } from "@/lib/analytics";

/** Today's remaining slots, from now + lead time until closing. */
function todaySlots(now: Date) {
  const day = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"][now.getDay()];
  const hours = brand.hours.find((h) => h.day === day);
  if (!hours) return [];
  const [oh, om] = hours.opens.split(":").map(Number);
  const [ch, cm] = hours.closes.split(":").map(Number);
  const step = brand.ordering.slotMinutes;
  const open = new Date(now); open.setHours(oh, om, 0, 0);
  const close = new Date(now); close.setHours(ch, cm, 0, 0);
  const earliest = new Date(Math.max(now.getTime() + brand.ordering.leadTimeMinutes * 60000, open.getTime()));
  const start = new Date(earliest);
  start.setMinutes(Math.ceil(start.getMinutes() / step) * step, 0, 0);
  const slots: string[] = [];
  for (let t = start; t <= close && slots.length < 16; t = new Date(t.getTime() + step * 60000)) {
    slots.push(t.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }));
  }
  return slots;
}

export function CheckoutClient() {
  const router = useRouter();
  const { lines, fulfilment, slot, setFulfilment, setSlot, setQty, clear } = useCart();
  const s = cartSummary(lines, fulfilment);
  const [slots, setSlots] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "" });

  useEffect(() => {
    // Slots depend on the visitor's clock and the persisted cart, so they're
    // computed after hydration to avoid a server/client mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSlots(todaySlots(new Date()));
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!slot && slots.length) setSlot(slots[0]);
  }, [slots, slot, setSlot]);

  if (!hydrated) return <div className="mt-10 h-64 animate-pulse rounded-[28px] bg-milk" />;

  if (s.detailed.length === 0) {
    return (
      <div className="mt-10 rounded-[28px] bg-milk p-10 text-center">
        <p className="display text-2xl">Your box is empty.</p>
        <Link href="/menu" className="btn btn-primary mt-6">Browse the menu</Link>
      </div>
    );
  }

  const field = (k: keyof typeof form, label: string, type = "text", autoComplete?: string, required = true) => (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <input
        type={type}
        required={required}
        autoComplete={autoComplete}
        value={form[k]}
        onChange={(e) => setForm({ ...form, [k]: e.target.value })}
        className="mt-1.5 block w-full rounded-2xl border-0 bg-milk px-4 py-3 text-base ring-1 ring-espresso/15 focus:ring-2 focus:ring-caramel focus:outline-none"
      />
    </label>
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    track("add_payment_info", { currency: brand.currency, value: s.total });
    const res = await placeOrder({ lines: s.detailed, fulfilment, slot, customer: form, total: s.total });
    if (!res.ok) {
      setError(res.error);
      setSubmitting(false);
      return;
    }
    track("purchase", { transaction_id: res.orderId, currency: brand.currency, value: s.total, shipping: s.delivery, items: s.detailed.map((l) => toItem(l.product, l.qty)) });
    const params = new URLSearchParams({ order: res.orderId, total: s.total.toFixed(2), f: fulfilment, slot });
    clear();
    router.push(res.redirectUrl ?? `/checkout/success?${params}`);
  };

  return (
    <form onSubmit={submit} className="mt-8 grid gap-8 md:grid-cols-[1.3fr_1fr] md:gap-12">
      <div className="space-y-8">
        <fieldset>
          <legend className="display text-2xl font-semibold">1. Pickup or delivery</legend>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {(["pickup", "delivery"] as const).map((f) => (
              <label key={f} className={`cursor-pointer rounded-2xl p-4 ring-1 transition ${fulfilment === f ? "bg-espresso text-milk ring-espresso" : "bg-milk ring-espresso/15"}`}>
                <input type="radio" name="fulfilment" value={f} checked={fulfilment === f} onChange={() => setFulfilment(f)} className="sr-only" />
                <span className="block font-semibold capitalize">{f}</span>
                <span className="text-sm opacity-75">{f === "pickup" ? `Free · ${brand.contact.street}` : `${formatPrice(brand.ordering.deliveryFee)}, free over ${formatPrice(brand.ordering.freeDeliveryThreshold)}`}</span>
              </label>
            ))}
          </div>
          <label className="mt-4 block">
            <span className="text-sm font-semibold">{fulfilment === "pickup" ? "Pickup time (today)" : "Delivery time (today)"}</span>
            {slots.length ? (
              <select value={slot} onChange={(e) => setSlot(e.target.value)} className="mt-1.5 block w-full rounded-2xl border-0 bg-milk px-4 py-3 text-base ring-1 ring-espresso/15">
                {slots.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            ) : (
              <p className="mt-1.5 rounded-2xl bg-milk px-4 py-3 text-sm">We’re closed for today; your order will be ready at opening tomorrow.</p>
            )}
          </label>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="display text-2xl font-semibold">2. Your details</legend>
          {field("name", "Name", "text", "name")}
          <div className="grid gap-4 sm:grid-cols-2">
            {field("phone", "Phone", "tel", "tel")}
            {field("email", "Email", "email", "email")}
          </div>
          {fulfilment === "delivery" && field("address", "Delivery address", "text", "street-address")}
        </fieldset>
      </div>

      <aside className="h-fit rounded-[28px] bg-milk p-6 md:sticky md:top-28">
        <h2 className="display text-2xl font-semibold">Order summary</h2>
        <ul className="mt-4 divide-y divide-espresso/10">
          {s.detailed.map((l) => (
            <li key={l.slug} className="flex items-center gap-3 py-3">
              <img src={productImage(l.slug, "whole")} alt="" width={48} height={48} className="h-12 w-12 rounded-xl bg-dough/40 object-contain" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{l.product.name}</p>
                <div className="mt-1 flex items-center gap-2 text-xs">
                  <button type="button" onClick={() => setQty(l.slug, l.qty - 1)} className="grid h-6 w-6 place-items-center rounded-full bg-cream" aria-label={`Remove one ${l.product.name}`}>−</button>
                  <span className="tabular-nums">{l.qty}</span>
                  <button type="button" onClick={() => setQty(l.slug, l.qty + 1)} className="grid h-6 w-6 place-items-center rounded-full bg-cream" aria-label={`Add one ${l.product.name}`}>+</button>
                </div>
              </div>
              <p className="text-sm font-semibold tabular-nums">{formatPrice(l.total)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1.5 border-t border-espresso/10 pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatPrice(s.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>{fulfilment === "pickup" ? "Pickup" : "Delivery"}</dt><dd className="tabular-nums">{s.delivery ? formatPrice(s.delivery) : "Free"}</dd></div>
          <div className="flex justify-between pt-1 text-lg font-bold"><dt>Total</dt><dd className="tabular-nums">{formatPrice(s.total)}</dd></div>
        </dl>
        {error && <p className="mt-3 rounded-xl bg-accent/10 p-3 text-sm text-accent" role="alert">{error}</p>}
        <button type="submit" disabled={submitting} className="btn btn-accent mt-5 w-full text-base disabled:opacity-60">
          {submitting ? "Placing order…" : `Pay now · ${formatPrice(s.total)}`}
        </button>
        <p className="mt-3 text-center text-xs text-espresso/55">
          {brand.ordering.paymentProvider === "none" ? "Concept demo: no payment is taken and no order is sent." : "Secure checkout."}
        </p>
      </aside>
    </form>
  );
}
