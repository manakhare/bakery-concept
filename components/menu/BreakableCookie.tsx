"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Product } from "@/content/products";
import { productImage } from "@/lib/content";
import { useHoldToBreak } from "@/hooks/useHoldToBreak";
import { track } from "@/lib/analytics";

const CRUMBS = [
  { dx: -70, dy: 60, r: 120, s: 9 },
  { dx: 64, dy: 74, r: -80, s: 7 },
  { dx: -30, dy: 96, r: 200, s: 6 },
  { dx: 40, dy: 104, r: 40, s: 10 },
  { dx: -96, dy: 20, r: 90, s: 5 },
  { dx: 92, dy: 30, r: -140, s: 6 },
  { dx: 8, dy: 120, r: 60, s: 8 },
  { dx: -54, dy: 120, r: 160, s: 5 },
  { dx: 70, dy: -20, r: 30, s: 6 },
  { dx: -80, dy: -16, r: -60, s: 7 },
];

const HINT: Record<Product["interaction"], { touch: string; label: string }> = {
  break: { touch: "Hold to break", label: "Break it open" },
  crunch: { touch: "Hold to crunch", label: "Snap it" },
  lid: { touch: "Hold to open", label: "Lift the lid" },
  reveal: { touch: "Hold to flip", label: "Flip it" },
};

type Props = {
  product: Product;
  /** When set, a tap / click navigates here (holds and hovers don't). */
  href?: string;
  size?: number;
  priority?: boolean;
  className?: string;
};

/**
 * The interactive product visual. Desktop: tilts with the cursor and breaks /
 * opens / flips on hover. Touch: press-and-hold does the same, with haptics.
 * Keyboard: a visible-on-focus button toggles it.
 */
export function BreakableCookie({ product, href, size = 640, priority = false, className = "" }: Props) {
  const [broken, setBroken] = useState(false);
  const [shake, setShake] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | null>(null);
  const kind = product.interaction;

  const setBrokenTracked = (next: boolean) => {
    setBroken(next);
    if (next) track("break_cookie", { item_id: product.slug, interaction: kind });
  };
  const toggle = () => {
    setBrokenTracked(!broken);
    setShake(true);
  };
  const hold = useHoldToBreak({ onBreak: toggle });

  useEffect(() => {
    if (!shake) return;
    const t = window.setTimeout(() => setShake(false), 400);
    return () => window.clearTimeout(t);
  }, [shake]);

  const resetTilt = () => {
    const el = stage.current;
    if (!el) return;
    el.classList.remove("is-tracking");
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rz", "0deg");
  };

  const mouse = {
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hoverTimer.current = window.setTimeout(() => setBrokenTracked(true), 180);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== "mouse") return hold.handlers.onPointerMove(e);
      const r = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      const el = stage.current!;
      el.classList.add("is-tracking");
      el.style.setProperty("--rx", `${(-y * 18).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${(x * 22).toFixed(2)}deg`);
      el.style.setProperty("--rz", `${(x * 6).toFixed(2)}deg`);
    },
    onPointerLeave: (e: React.PointerEvent) => {
      if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
      hold.handlers.onPointerLeave();
      if (e.pointerType === "mouse") {
        setBroken(false);
        resetTilt();
      }
    },
  };

  const whole = productImage(product.slug, "whole");
  const center = productImage(product.slug, "center");
  const lid = `/menu/${product.slug}/lid.webp`;
  const imgProps = { width: size, height: size, draggable: false, decoding: "async" as const, loading: priority ? ("eager" as const) : ("lazy" as const) };

  const visual = (
    <div
      className={`relative aspect-square select-none [perspective:900px] [-webkit-touch-callout:none] ${shake ? "animate-shake" : ""}`}
      data-broken={broken}
      data-interaction={kind}
    >
      <div ref={stage} className="stage absolute inset-0">
        {kind === "reveal" ? (
          <>
            <img {...imgProps} src={whole} alt={product.name} className="layer face" />
            <img {...imgProps} src={center} alt="" className="layer face face-back" />
          </>
        ) : kind === "lid" ? (
          <>
            <img {...imgProps} src={center} alt={product.name} className="layer lid-center" />
            <img {...imgProps} src={lid} alt="" className="layer lid-layer" />
          </>
        ) : (
          <>
            <img {...imgProps} src={center} alt="" className="layer center-layer" />
            {CRUMBS.slice(0, kind === "crunch" ? 10 : 6).map((c, i) => (
              <span
                key={i}
                className="crumb"
                style={{ ["--dx" as string]: `${c.dx * 1.3}px`, ["--dy" as string]: `${c.dy * 1.3}px`, ["--r" as string]: `${c.r}deg`, ["--s" as string]: `${c.s}px`, ["--c" as string]: product.art.dough ?? "#B98559" }}
              />
            ))}
            <img {...imgProps} src={whole} alt={product.name} className="layer half-l" />
            <img {...imgProps} src={whole} alt="" className="layer half-r" />
          </>
        )}
      </div>

      {/* touch hold progress */}
      <svg viewBox="0 0 50 50" className="hold-ring pointer-events-none absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2" data-holding={hold.holding} style={{ opacity: hold.holding ? 1 : 0 }} aria-hidden>
        <circle cx="25" cy="25" r="23" fill="rgb(251 247 240 / .35)" stroke="rgb(251 247 240 / .6)" strokeWidth="2" />
        <circle className="progress" cx="25" cy="25" r="23" fill="none" stroke="#D9572B" strokeWidth="3.5" strokeLinecap="round" transform="rotate(-90 25 25)" />
      </svg>

      <span className="pointer-events-none absolute bottom-1 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-full bg-espresso/75 px-2.5 py-1 text-[11px] font-semibold text-milk backdrop-blur pointer-coarse:block">
        {broken ? product.centerLabel : HINT[kind].touch}
      </span>
    </div>
  );

  const common = {
    ...mouse,
    onPointerDown: hold.handlers.onPointerDown,
    onPointerUp: hold.handlers.onPointerUp,
    onPointerCancel: hold.handlers.onPointerCancel,
    onContextMenu: hold.handlers.onContextMenu,
    className: `relative block touch-pan-y ${className}`,
  };

  return (
    <div className="relative">
      {href ? (
        <Link
          href={href}
          {...common}
          aria-label={`${product.name}: view details`}
          onClick={(e) => {
            if (hold.swallowClick()) e.preventDefault();
          }}
        >
          {visual}
        </Link>
      ) : (
        <div {...common}>{visual}</div>
      )}
      <button
        type="button"
        onClick={toggle}
        aria-pressed={broken}
        className="sr-only focus:not-sr-only focus:absolute focus:right-2 focus:top-2 focus:z-10 focus:rounded-full focus:bg-espresso focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-milk"
      >
        {broken ? "Put it back together" : `${HINT[kind].label}: see the ${product.centerLabel.toLowerCase()}`}
      </button>
      <p className="sr-only" aria-live="polite">{broken ? `Showing the ${product.centerLabel}` : ""}</p>
    </div>
  );
}
