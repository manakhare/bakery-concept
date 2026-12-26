"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { brand } from "@/brand/brand.config";
import { formatPrice, fullAddress } from "@/lib/content";

/** The address bar is editable by anyone who shares a link, so only values in
    the shape checkout produces are shown; anything else is dropped. */
const ORDER_ID = /^[A-Z]{2}-\d{4}$/;
const SLOT = /^\d{1,2}:\d{2} [AP]M$/;

export function SuccessDetails() {
  const q = useSearchParams();
  const order = q.get("order") ?? "";
  const total = Number(q.get("total"));
  const known = ORDER_ID.test(order) && Number.isFinite(total) && total > 0;
  const pickup = q.get("f") !== "delivery";
  const slot = SLOT.test(q.get("slot") ?? "") ? q.get("slot") : null;
  return (
    <>
      <p className="mt-4 text-lg leading-relaxed text-espresso/75">
        {known && <>Order <strong className="text-espresso">{order}</strong> · {formatPrice(total)}. </>}
        {pickup ? `Pick it up warm at ${fullAddress()}` : "We’ll bring it to your door"}
        {slot ? ` at ${slot}` : ""}.
      </p>
      {brand.isConcept && (
        <p className="mx-auto mt-4 max-w-md rounded-2xl bg-milk p-3 text-sm text-espresso/65">
          This is a concept demo. No payment was taken and no order was sent to a bakery.
        </p>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/menu" className="btn btn-primary">Order something else</Link>
        <a href={brand.contact.mapsUrl} target="_blank" rel="noopener" className="btn btn-ghost">Get directions</a>
      </div>
    </>
  );
}
