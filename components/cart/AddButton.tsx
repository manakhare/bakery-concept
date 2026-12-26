"use client";

import { useEffect, useState } from "react";
import { useAddToCart } from "@/hooks/useAddToCart";

type Props = { slug: string; label?: string; className?: string; qty?: number; openDrawer?: boolean; compact?: boolean; name?: string };

/** One-tap add with a short "Added" confirmation; no page change. */
export function AddButton({ slug, label = "Add", className = "", qty = 1, openDrawer = false, compact = false, name }: Props) {
  const add = useAddToCart();
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const t = window.setTimeout(() => setAdded(false), 1300);
    return () => window.clearTimeout(t);
  }, [added]);

  return (
    <button
      type="button"
      onClick={() => {
        add(slug, { qty, openDrawer });
        setAdded(true);
      }}
      aria-label={name ? `Add ${name} to your box` : undefined}
      className={`btn ${added ? "bg-pistachio text-white" : "btn-primary"} ${compact ? "min-h-10 px-4 py-2 text-sm" : ""} ${className}`}
    >
      <span aria-hidden>{added ? "✓" : "+"}</span>
      <span>{added ? "Added" : label}</span>
      <span className="sr-only" aria-live="polite">{added ? `${name ?? "Item"} added to your box` : ""}</span>
    </button>
  );
}
