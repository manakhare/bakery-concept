import type { Metadata } from "next";
import { Suspense } from "react";
import { SuccessDetails } from "./SuccessDetails";

export const metadata: Metadata = {
  title: "Order placed",
  robots: { index: false, follow: false },
};

export default function SuccessPage() {
  return (
    <div className="bg-cream pb-24 pt-32 md:pt-40">
      <div className="container-x max-w-2xl text-center">
        <svg viewBox="0 0 120 120" className="mx-auto h-28 w-28" aria-hidden>
          <circle cx="60" cy="60" r="50" fill="#D9A86C" />
          <circle cx="45" cy="48" r="6" fill="#3A2316" />
          <circle cx="72" cy="66" r="7" fill="#3A2316" />
          <circle cx="50" cy="78" r="5" fill="#3A2316" />
          <path d="M40 60 l14 14 l28 -30" stroke="#FBF7F0" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h1 className="display mt-6 text-5xl font-semibold md:text-6xl">Your cookies are in the oven.</h1>
        <Suspense fallback={<p className="mt-4 text-lg">Confirming your order…</p>}>
          <SuccessDetails />
        </Suspense>
      </div>
    </div>
  );
}
