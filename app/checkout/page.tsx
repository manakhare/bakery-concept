import type { Metadata } from "next";
import { CheckoutClient } from "./CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
  alternates: { canonical: "/checkout" },
};

export default function CheckoutPage() {
  return (
    <div className="bg-cream pb-20 pt-28 md:pt-36">
      <div className="container-x">
        <h1 className="display text-5xl font-semibold md:text-6xl">Checkout</h1>
        <CheckoutClient />
      </div>
    </div>
  );
}
