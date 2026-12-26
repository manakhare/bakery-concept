"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { frameCount, getFrame, onFramesChange } from "@/lib/preload";

export type ScrollSequenceHandle = { setProgress: (p: number) => void };

/**
 * Canvas frame-sequence player. The parent feeds scroll progress (0–1); a rAF
 * loop eases the displayed frame toward the target so scrubbing feels fluid
 * even with coarse native touch scrolling.
 */
type Props = {
  sceneId: string;
  className?: string;
  steps?: number;
  /**
   * Touch devices only: how far (as a fraction of the clip) device tilt can
   * push playback either side of the scroll position. Tilting the phone
   * literally plays the drip / stir back and forth.
   */
  tiltScrub?: number;
};

export const ScrollSequence = forwardRef<ScrollSequenceHandle, Props>(
  function ScrollSequence({ sceneId, className, steps, tiltScrub = 0 }, ref) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const target = useRef(0);
    const current = useRef(-1);
    const drawn = useRef<HTMLImageElement | null>(null);
    const dirty = useRef(true);

    useImperativeHandle(ref, () => ({
      setProgress: (p: number) => {
        target.current = Math.max(0, Math.min(1, p));
      },
    }));

    useEffect(() => {
      const el = canvas.current!;
      const ctx = el.getContext("2d", { alpha: true })!;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const tiltable = tiltScrub > 0 && !reduced && window.matchMedia("(pointer: coarse)").matches;
      const rootStyle = document.documentElement.style;
      let raf = 0;

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = el.clientWidth, h = el.clientHeight;
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
        dirty.current = true;
      };
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      resize();

      const draw = (img: HTMLImageElement) => {
        const cw = el.width, ch = el.height;
        const s = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
        const w = img.naturalWidth * s, h = img.naturalHeight * s;
        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
        drawn.current = img;
        dirty.current = false;
      };

      const loop = () => {
        const n = frameCount(sceneId);
        if (n) {
          // --tx is written inline on <html> by useDeviceTilt (cheap to read).
          const tilt = tiltable ? (parseFloat(rootStyle.getPropertyValue("--tx")) || 0) * tiltScrub : 0;
          let goal = Math.max(0, Math.min(1, target.current + tilt)) * (n - 1);
          if (reduced && steps && steps > 1) {
            // Snap to discrete resting frames instead of scrubbing.
            const step = Math.min(steps - 1, Math.floor(target.current * steps));
            goal = Math.round((step / (steps - 1)) * (n - 1));
            current.current = goal;
          } else {
            current.current = current.current < 0 ? goal : current.current + (goal - current.current) * 0.22;
            if (Math.abs(goal - current.current) < 0.02) current.current = goal;
          }
          const img = getFrame(sceneId, Math.round(current.current));
          if (img && (img !== drawn.current || dirty.current)) draw(img);
        }
        raf = requestAnimationFrame(loop);
      };
      // Only run the loop while the canvas is on screen.
      const io = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(raf);
        if (entry.isIntersecting) raf = requestAnimationFrame(loop);
      });
      io.observe(el);
      const off = onFramesChange(() => (dirty.current = true));

      return () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        off();
      };
    }, [sceneId, steps, tiltScrub]);

    return <canvas ref={canvas} className={className} aria-hidden="true" />;
  },
);
