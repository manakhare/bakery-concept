"use client";

import { useEffect } from "react";
import { useUi } from "@/store/cart";

/** `tile` rises like proofing dough; `press` lands like a cookie cutter. */
type Kind = "tile" | "press";

const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

// Individual `scale` / `translate` properties, so nothing here competes with
// the `transform` that buttons and cards use for hover and press states.
const KEYFRAMES: Record<Kind, Keyframe[]> = {
  tile: [
    { opacity: 0, translate: "0 40px", scale: "0.97 0.8", easing: EASE_OUT },
    { opacity: 1, offset: 0.35 },
    { translate: "0 0", scale: "1.006 1.025", offset: 0.6, easing: "ease-in-out" },
    { scale: "0.999 0.993", offset: 0.82, easing: "ease-out" },
    { opacity: 1, translate: "0 0", scale: "1 1" },
  ],
  press: [
    { opacity: 0, scale: "1.28", easing: "cubic-bezier(0.5, 0, 0.9, 0.5)" },
    { opacity: 1, scale: "0.93", offset: 0.5, easing: "ease-out" },
    { scale: "1.03", offset: 0.76, easing: "ease-in-out" },
    { opacity: 1, scale: "1" },
  ],
};
const DURATION: Record<Kind, number> = { tile: 900, press: 480 };
const STAGGER = 85;
const MAX_STAGGERED = 7;

/** Words of every tile already played, for the whole visit. A cookie card seen
    on the home page does not perform again on the menu page. */
const played = new Set<string>();

/**
 * Plays a one-time entrance on every `[data-reveal]` element as it first comes
 * into view. Mounted once in the layout; markup stays in server components.
 *
 * The hidden state lives behind `html.reveal-on`, which only this component
 * adds, so without JavaScript or with reduced motion everything just shows.
 */
export function RevealOnView() {
  const ready = useUi((s) => s.ready);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    root.classList.add("reveal-on");
    return () => root.classList.remove("reveal-on");
  }, []);

  useEffect(() => {
    // Wait for the loader to lift, or the first entrances play behind it.
    if (!ready || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const keys = new WeakMap<Element, string>();

    const io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
          .forEach((e, i) => {
            const el = e.target as HTMLElement;
            const kind: Kind = el.dataset.reveal === "press" ? "press" : "tile";
            io.unobserve(el);
            const key = keys.get(el);
            if (key) played.add(key);
            el.animate(KEYFRAMES[kind], {
              duration: DURATION[kind],
              delay: Math.min(i, MAX_STAGGERED) * STAGGER,
              fill: "backwards",
            });
            el.dataset.revealed = "";
          });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    const collect = (scope: ParentNode) => {
      scope.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])").forEach((el) => {
        if (keys.has(el)) return;
        // Read now, before "Add" can turn into "Added".
        const key = el.textContent ?? "";
        keys.set(el, key);
        if (played.has(key)) el.dataset.revealed = "";
        else io.observe(el);
      });
    };

    const main = document.getElementById("main") ?? document.body;
    collect(main);
    // Client navigations and streamed content add tiles later.
    const mo = new MutationObserver((records) => {
      if (records.some((r) => r.addedNodes.length)) collect(main);
    });
    mo.observe(main, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [ready]);

  return null;
}
