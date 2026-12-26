"use client";

import { useEffect, useLayoutEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCart, useUi } from "@/store/cart";

gsap.registerPlugin(ScrollTrigger);

/**
 * App-wide client effects: cart rehydration and smooth scrolling.
 * Lenis runs on fine-pointer (desktop) devices only; touch devices keep
 * native momentum scrolling, which is faster and more battery-friendly.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const ready = useUi((s) => s.ready);

  // A layout effect, so it runs before any component's ordinary effect: every
  // cart update saves, and one that ran first would save an empty box over
  // the visitor's.
  useLayoutEffect(() => {
    useCart.persist.rehydrate();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ScrollTrigger.refresh();
    if (!fine || reduced) return;

    const lenis = new Lenis({ lerp: 0.11, anchors: { offset: -72 }, autoRaf: false });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [ready]);

  // Keep the cart drawer from leaving the page scroll-locked.
  const open = useCart((s) => s.open);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  return <>{children}</>;
}
