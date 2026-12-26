"use client";

import { useEffect, useRef, useState } from "react";
import { preloadAll } from "@/lib/preload";
import { useUi } from "@/store/cart";

const MESSAGES = [
  "Preheating the oven…",
  "Browning the butter…",
  "Folding in the chocolate…",
  "Melting the gooey centre…",
  "Pulling the espresso…",
  "Dusting with sea salt…",
  "Almost out of the oven…",
];

/** Bites around the cookie edge, eaten in order then refilled in order. */
const BITES = [
  { cx: 195, cy: 56, r: 36 },
  { cx: 202, cy: 138, r: 32 },
  { cx: 143, cy: 197, r: 34 },
  { cx: 61, cy: 190, r: 31 },
  { cx: 13, cy: 122, r: 35 },
  { cx: 35, cy: 42, r: 32 },
  { cx: 110, cy: 7, r: 34 },
];
const CHIPS = [
  [80, 70, 11], [128, 92, 9], [70, 128, 10], [118, 140, 12], [100, 108, 7], [140, 60, 8], [56, 98, 7],
] as const;

type Props = { sceneIds: string[]; images: string[]; timeoutMs?: number };

export function CookieLoader({ sceneIds, images, timeoutMs = 12000 }: Props) {
  const [progress, setProgress] = useState(0);
  const [msg, setMsg] = useState(0);
  const [phase, setPhase] = useState<"loading" | "done" | "gone">("loading");
  const setReady = useUi((s) => s.setReady);
  const finished = useRef(false);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const finish = () => {
      if (finished.current) return;
      finished.current = true;
      setProgress(1);
      setPhase("done");
      window.setTimeout(() => {
        document.documentElement.classList.remove("is-loading");
        setReady(true);
        window.dispatchEvent(new Event("media:ready"));
        setPhase("gone");
      }, 650);
    };

    const timer = window.setTimeout(finish, timeoutMs);
    preloadAll({ sceneIds, images, onProgress: (d, t) => setProgress(d / t) }).then(finish, finish);
    const rot = window.setInterval(() => setMsg((m) => (m + 1) % MESSAGES.length), 1700);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(rot);
    };
  }, [sceneIds, images, timeoutMs, setReady]);

  if (phase === "gone") return null;
  const pct = Math.round(progress * 100);

  return (
    <div
      className="loader fixed inset-0 z-[100] flex flex-col items-center justify-center bg-cream px-6 text-espresso transition-opacity duration-500"
      style={{ opacity: phase === "done" ? 0 : 1 }}
      role="status"
      aria-live="polite"
      aria-label={`Loading ${pct}%`}
    >
      <svg viewBox="-20 -20 260 280" className="h-40 w-40 md:h-52 md:w-52" aria-hidden>
        <defs>
          <radialGradient id="ld-dough" cx="0.42" cy="0.38" r="0.65">
            <stop offset="0" stopColor="#F0CF9C" />
            <stop offset="0.7" stopColor="#D9A86C" />
            <stop offset="1" stopColor="#A9743F" />
          </radialGradient>
          <mask id="ld-bites">
            <rect x="-40" y="-40" width="320" height="320" fill="#fff" />
            {phase === "loading" &&
              BITES.map((b, i) => (
                <circle key={i} className="bite" cx={b.cx} cy={b.cy} r={b.r} fill="#000" style={{ animationDelay: `${i * 0.38}s` }} />
              ))}
          </mask>
        </defs>
        <ellipse cx="110" cy="232" rx="78" ry="10" fill="#3A2316" opacity="0.15" />
        <g className="loader-cookie">
          <g mask="url(#ld-bites)">
            <circle cx="110" cy="105" r="98" fill="url(#ld-dough)" />
            <path d="M60 60 l18 8 l-6 14 M140 150 l-14 -6 l8 -12 M150 90 l-16 4" stroke="#F5D9AE" strokeWidth="3" fill="none" strokeLinecap="round" />
            {CHIPS.map(([x, y, r], i) => (
              <g key={i}>
                <circle cx={x + 10} cy={y + 2} r={r} fill="#3A2316" />
                <circle cx={x + 7} cy={y - 1} r={r * 0.35} fill="#fff" opacity="0.25" />
              </g>
            ))}
          </g>
        </g>
        {phase === "loading" &&
          BITES.map((b, i) => (
            <rect
              key={i}
              className="loader-crumb"
              x={b.cx - 4}
              y={b.cy}
              width="7"
              height="6"
              rx="2"
              fill="#B98559"
              style={{ animationDelay: `${i * 0.38}s`, ["--dx" as string]: `${(i % 2 ? 1 : -1) * 14}px` }}
            />
          ))}
      </svg>

      <p className="display mt-6 text-2xl md:text-3xl" aria-hidden>
        {phase === "done" ? "Fresh out of the oven." : MESSAGES[msg]}
      </p>

      <div className="mt-6 w-64 max-w-full md:w-80">
        <div className="h-2 w-full overflow-hidden rounded-full bg-dough/70">
          <div
            className="h-full rounded-full bg-gradient-to-r from-caramel to-chocolate transition-[width] duration-300 ease-out"
            style={{ width: `${Math.max(4, pct)}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-xs font-semibold tracking-wide text-cocoa">
          <span>Baking the experience</span>
          <span className="tabular-nums">{pct}%</span>
        </div>
      </div>
    </div>
  );
}
