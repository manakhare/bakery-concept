"use client";

import { useCallback, useRef, useState } from "react";

/**
 * Press-and-hold gesture for touch screens. Holding for `duration` ms toggles
 * the broken state, buzzes on Android (navigator.vibrate) and shakes visually
 * on iOS, which has no vibration API. A short tap stays a normal tap/click.
 */
export function useHoldToBreak({ duration = 600, onBreak }: { duration?: number; onBreak: () => void }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  /** True right after a completed hold, so the following click is swallowed. */
  const consumed = useRef(false);

  const cancel = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    start.current = null;
    setHolding(false);
  }, []);

  const handlers = {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType !== "touch") return;
      consumed.current = false;
      start.current = { x: e.clientX, y: e.clientY };
      setHolding(true);
      timer.current = window.setTimeout(() => {
        consumed.current = true;
        setHolding(false);
        timer.current = null;
        try {
          navigator.vibrate?.([18, 40, 28]);
        } catch {
          /* unsupported */
        }
        onBreak();
      }, duration);
    },
    onPointerMove: (e: React.PointerEvent) => {
      // Scrolling the page cancels the hold.
      if (start.current && Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 10) cancel();
    },
    onPointerUp: cancel,
    onPointerLeave: cancel,
    onPointerCancel: cancel,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };

  /** Call from onClick: returns true if the click should be ignored. */
  const swallowClick = () => {
    const c = consumed.current;
    consumed.current = false;
    return c;
  };

  return { holding, handlers, swallowClick, duration };
}
