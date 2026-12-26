"use client";

import { useRef, useState } from "react";
import { useUi } from "@/store/cart";

type Props = {
  /**
   * Server-rendered cards, drawn once in the HTML. `repeat` is the same card
   * with its links out of the tab order, for the copies that fill the loop.
   */
  items: { id: string; card: React.ReactNode; repeat: React.ReactNode }[];
  label: string;
  header: React.ReactNode;
};

/** Enough repeats that the row never runs out, even on ultra-wide screens. */
const COPIES = 3;
const SECONDS_PER_CARD = 8;
const HOVER_RATE = 0.3;
const DRAG_THRESHOLD = 6;

/**
 * A row of cards that never stops moving. It slows under the cursor so a
 * review can be read, can be swiped or dragged, and has a pause button.
 *
 * The motion is one CSS transform animation (so it runs off the main thread);
 * dragging scrubs that animation's clock instead of fighting it.
 */
export function ReviewCarousel({ items, label, header }: Props) {
  const ready = useUi((s) => s.ready);
  const [paused, setPaused] = useState(false);
  const track = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; time: number; active: boolean } | null>(null);
  const justDragged = useRef(false);

  const duration = items.length * SECONDS_PER_CARD * 1000;
  const animation = () => track.current?.getAnimations()[0];
  const setWidth = () => (track.current?.offsetWidth ?? 1) / COPIES;

  const seek = (ms: number) => {
    const a = animation();
    if (a) a.currentTime = ((ms % duration) + duration) % duration;
  };
  const resume = () => {
    if (!paused) animation()?.play();
  };

  const endDrag = () => {
    if (!drag.current) return;
    justDragged.current = drag.current.active;
    drag.current = null;
    resume();
  };

  return (
    <>
      <div className="container-x flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        {header}
        <button
          type="button"
          onClick={() => {
            if (paused) animation()?.play();
            else animation()?.pause();
            setPaused(!paused);
          }}
          className="marquee-toggle btn btn-ghost min-h-11 shrink-0 self-start px-4 py-2 text-sm md:self-auto"
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
            {paused ? <path d="M4 2.5v11l9-5.5-9-5.5Z" /> : <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" />}
          </svg>
          {paused ? "Play reviews" : "Pause reviews"}
        </button>
      </div>

      <div
        role="group"
        aria-label={label}
        data-reveal="tile"
        className="marquee mt-4"
        onPointerEnter={(e) => e.pointerType === "mouse" && animation()?.updatePlaybackRate(HOVER_RATE)}
        onPointerLeave={(e) => e.pointerType === "mouse" && animation()?.updatePlaybackRate(1)}
        onPointerDown={(e) => {
          justDragged.current = false;
          const a = animation();
          if (e.button !== 0 || !a) return;
          drag.current = { x: e.clientX, time: Number(a.currentTime ?? 0), active: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (!d.active) {
            if (Math.abs(dx) < DRAG_THRESHOLD) return;
            d.active = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            const a = animation();
            a?.pause();
            // The row kept moving until now; grab it where it actually is.
            d.x = e.clientX;
            d.time = Number(a?.currentTime ?? 0);
            return;
          }
          seek(d.time - (dx / setWidth()) * duration);
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(e) => {
          if (!justDragged.current) return;
          justDragged.current = false;
          e.preventDefault();
          e.stopPropagation();
        }}
        onFocus={(e) => {
          if (!e.target.matches(":focus-visible")) return;
          const card = e.target.closest("li");
          animation()?.pause();
          // Bring the focused card in from the edge.
          if (card) seek(((card.offsetLeft - 24) / setWidth()) * duration);
        }}
        onBlur={resume}
      >
        <ul ref={track} className="marquee-track" data-running={ready} style={{ animationDuration: `${duration}ms`, ["--copies" as string]: COPIES }}>
          {Array.from({ length: ready ? COPIES : 1 }, (_, copy) =>
            items.map((it) => (
              // Repeats are for the eye only: clickable, but hidden from screen
              // readers and skipped by the keyboard.
              <li key={`${copy}-${it.id}`} className="marquee-item" aria-hidden={copy > 0 || undefined}>
                {copy ? it.repeat : it.card}
              </li>
            )),
          )}
        </ul>
      </div>
    </>
  );
}
