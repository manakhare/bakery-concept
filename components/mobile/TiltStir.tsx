"use client";

import { useDeviceTilt } from "@/hooks/useDeviceTilt";

/**
 * Tilt controls for the scroll scenes. Tilt (or a finger drag as fallback)
 * writes --tx, which ScrollSequence uses to play the real footage back and
 * forth around the scroll position: tilting literally drips and stirs.
 */

/**
 * Touch-only hint under the product: quiet caption text, no pill, so it
 * never sits on top of the footage. Tapping it asks iOS for motion access.
 */
export function TiltChip({ kind, tone = "light" }: { kind: "drip" | "swirl"; tone?: "light" | "dark" }) {
  const { status, enable } = useDeviceTilt();
  const verb = kind === "swirl" ? "stir" : "drip";
  const label =
    status === "active"
      ? `Tilt your phone to ${verb}`
      : status === "denied" || status === "unsupported"
        ? `Drag sideways to ${verb}`
        : `Tilt to ${verb}`;

  return (
    <button
      type="button"
      onClick={enable}
      disabled={status === "active"}
      className={`pointer-events-auto absolute -bottom-4 left-1/2 z-10 hidden min-h-10 -translate-x-1/2 items-center gap-1.5 whitespace-nowrap px-3 text-xs font-medium tracking-wide transition-opacity active:opacity-60 pointer-coarse:inline-flex ${
        tone === "light"
          ? "text-milk/80 [text-shadow:0_1px_10px_rgb(36_22_14/0.9)]"
          : "text-espresso/70 [text-shadow:0_1px_10px_rgb(251_247_240/0.9)]"
      }`}
    >
      <TiltIcon />
      {label}
    </button>
  );
}

function TiltIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden>
      <rect x="5" y="2.5" width="6" height="11" rx="1.4" transform="rotate(-14 8 8)" />
      <path d="M1.8 6.2a6.5 6.5 0 0 0 0 3.6M14.2 6.2a6.5 6.5 0 0 1 0 3.6" />
    </svg>
  );
}

/** Finger-drag fallback surface. */
export function TiltDragSurface({ children }: { children: React.ReactNode }) {
  const { dragHandlers } = useDeviceTilt();
  return (
    <div className="absolute inset-0 touch-pan-y" {...dragHandlers}>
      {children}
    </div>
  );
}
