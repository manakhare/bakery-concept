"use client";

/**
 * Checkout boundary. In this concept phase no payment is taken: `placeOrder`
 * simulates a successful order so the full funnel can be demoed and tracked.
 *
 * To integrate payments later, replace the body of `placeOrder` with a call to
 * an API route (e.g. app/api/checkout/route.ts creating a Stripe Checkout
 * Session) and redirect to the returned URL. Nothing else needs to change.
 *
 * SECURITY: send only slugs and quantities, and look prices up on the server.
 * `total` and every line price here come from the browser and can be edited.
 */
import { brand } from "@/brand/brand.config";
import type { DetailedLine, Fulfilment } from "@/store/cart";

export type OrderRequest = {
  lines: DetailedLine[];
  fulfilment: Fulfilment;
  slot: string;
  customer: { name: string; phone: string; email: string; address?: string };
  total: number;
};

export type OrderResult = { ok: true; orderId: string; redirectUrl?: string } | { ok: false; error: string };

export async function placeOrder(req: OrderRequest): Promise<OrderResult> {
  if (!req.lines.length) return { ok: false, error: "Your box is empty." };
  if (brand.ordering.paymentProvider !== "none") {
    return { ok: false, error: "Payment provider not configured yet." };
  }
  await new Promise((r) => setTimeout(r, 900));
  const orderId = `CH-${Math.floor(1000 + Math.random() * 9000)}`;
  return { ok: true, orderId };
}
