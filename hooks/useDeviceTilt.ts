"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { track } from "@/lib/analytics";

/**
 * Writes normalised tilt (-1…1) into the CSS variables --tx / --ty on <html>,
 * so any element can react with pure CSS and no React re-renders.
 *
 * Sources:
 *  1. Device orientation (phones). iOS needs a permission prompt from a tap.
 *  2. Finger drag on a surface (fallback when permission is denied).
 *  3. Mouse position on desktop (subtle parallax).
 */
type Status = "idle" | "active" | "denied" | "unsupported";

const useTiltStore = create<{ status: Status; set: (s: Status) => void }>()((set) => ({
  status: "idle",
  set: (status) => set({ status }),
}));

function write(x: number, y: number) {
  const s = document.documentElement.style;
  s.setProperty("--tx", Math.max(-1, Math.min(1, x)).toFixed(3));
  s.setProperty("--ty", Math.max(-1, Math.min(1, y)).toFixed(3));
}

type OrientationCtor = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<"granted" | "denied"> };

let orientationBound = false;
function bindOrientation() {
  if (orientationBound) return;
  orientationBound = true;
  let raf = 0;
  window.addEventListener("deviceorientation", (e) => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => write((e.gamma ?? 0) / 35, ((e.beta ?? 45) - 45) / 35));
  });
}

let mouseBound = false;
/** Desktop mouse parallax; mounted once from the layout. */
export function useMouseTilt() {
  useEffect(() => {
    if (mouseBound || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    mouseBound = true;
    const onMove = (e: PointerEvent) => write((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    window.addEventListener("pointermove", onMove, { passive: true });
  }, []);
}

export function useDeviceTilt() {
  const status = useTiltStore((s) => s.status);
  const setStatus = useTiltStore((s) => s.set);

  /** Must be called from a user gesture (tap) for iOS. */
  const enable = async () => {
    const Ctor = window.DeviceOrientationEvent as OrientationCtor | undefined;
    if (!Ctor) return setStatus("unsupported");
    try {
      if (typeof Ctor.requestPermission === "function") {
        const res = await Ctor.requestPermission();
        if (res !== "granted") return setStatus("denied");
      }
      bindOrientation();
      setStatus("active");
      track("tilt_enabled");
    } catch {
      setStatus("denied");
    }
  };

  const dragHandlers = {
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== "touch" || status === "active") return;
      const r = e.currentTarget.getBoundingClientRect();
      write(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    },
    onPointerUp: () => status !== "active" && write(0, 0),
    onPointerCancel: () => status !== "active" && write(0, 0),
  };

  return { status, enable, dragHandlers };
}
