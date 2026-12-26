"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Scene, SceneStep } from "@/content/scenes";
import { ScrollSequence, type ScrollSequenceHandle } from "./ScrollSequence";
import { TiltChip, TiltDragSurface } from "@/components/mobile/TiltStir";
import { useAddToCart } from "@/hooks/useAddToCart";

gsap.registerPlugin(ScrollTrigger);

type Props = { scene: Scene; first?: boolean; children?: React.ReactNode };

/**
 * One chapter of the scroll story.
 *
 * iPad and up (md+): pinned, with copy on the left, a scrubbed frame sequence
 * on the right, the background tweening between steps and dots showing
 * progress (the pattern from the reference videos).
 *
 * Phones: no scroll animation. A plain section shows the scene's
 * `mobileStep` copy, then a large still of the product, and nothing overlaps.
 */
export function StoryScene({ scene, first = false, children }: Props) {
  const section = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const seq = useRef<ScrollSequenceHandle>(null);
  const [step, setStep] = useState(0);
  const n = scene.steps.length;

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      const interp = gsap.utils.interpolate(scene.steps.map((s) => s.bg));
      const apply = (p: number) => {
        seq.current?.setProgress(p);
        const el = panel.current;
        if (el) {
          el.style.setProperty("--p", p.toFixed(3));
          el.style.backgroundColor = interp(Math.min(1, Math.max(0, (p * n - 0.5) / (n - 1))));
        }
        setStep(Math.min(n - 1, Math.floor(p * n)));
      };
      const st = ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => apply(self.progress),
        onRefresh: (self) => apply(self.progress),
      });
      apply(st.progress);
      return () => {
        st.kill();
        panel.current?.style.removeProperty("background-color");
      };
    });
    mm.add("(max-width: 767.98px)", () => setStep(scene.mobileStep));
    return () => mm.revert();
  }, [scene, n]);

  const tone = scene.steps[step].tone;
  // Headline colour follows the scene's opening step so it never flips mid-scroll.
  const light = scene.steps[0].tone === "light";
  const Heading = first ? "h1" : "h2";
  const still = `/sequences/${scene.id}/still.webp`;

  return (
    <section
      ref={section}
      id={`scene-${scene.id}`}
      aria-labelledby={`scene-${scene.id}-title`}
      className="relative md:h-[calc(var(--len)*100svh)]"
      style={{ ["--len" as string]: scene.length }}
    >
      <div
        ref={panel}
        className="relative overflow-hidden md:sticky md:top-0 md:h-svh"
        // Footage and stills carry a studio backdrop equal to step 1's colour.
        style={{ backgroundColor: scene.steps[0].bg }}
      >
        <div
          className={`container-x ${first ? "pt-24" : "pt-16"} pb-14 md:grid md:h-full md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:grid-rows-1 md:items-center md:gap-6 md:pb-8 md:pt-24 lg:gap-10`}
        >
          <div className={`relative z-10 ${light ? "text-milk" : "text-espresso"}`}>
            <p className={`eyebrow ${light ? "text-dough" : "text-caramel"}`}>{scene.eyebrow}</p>
            {/* Fixed for the whole scene: the eye reads it once, then follows
                the footage. */}
            <Heading
              id={`scene-${scene.id}-title`}
              className="hero-title mt-3 text-[clamp(3rem,15vw,4.25rem)] md:mt-4 md:text-[clamp(3.4rem,7.4vw,7.75rem)]"
            >
              <span className="soft">{scene.title[0]}</span> <span className="bold">{scene.title[1]}</span>
            </Heading>

            {/* Only this caption changes per step. All steps share one grid
                cell, so the block keeps its height and nothing below jumps. */}
            <div className="mt-5 grid [grid-template-areas:'stack'] md:mt-8">
              {scene.steps.map((s, i) => (
                <StepCaption
                  key={i}
                  s={s}
                  i={i}
                  n={n}
                  active={i === step}
                  mobile={i === scene.mobileStep}
                  light={light}
                />
              ))}
            </div>
          </div>

          {/* Phones: one big still, bleeding past the page margins; its
              backdrop is feathered into the section colour. */}
          {/* md:hidden on the <picture> itself: a visible <picture> would take
              the right-hand grid cell and push the animation onto a new row.
              iPad and up never fetch the still either (they play the frames). */}
          <picture className="block md:hidden">
            <source media="(min-width: 768px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />
            <img
              src={still}
              alt=""
              width={960}
              height={960}
              decoding="async"
              fetchPriority={first ? "high" : "auto"}
              className={`still relative left-1/2 mt-2 block aspect-square max-w-none -translate-x-1/2 ${
                first ? "w-[min(118vw,max(330px,calc(100svh-23rem)))]" : "w-[124vw]"
              }`}
            />
          </picture>

          {/* iPad and up: the product is the hero, a square sized from the
              space left (see .scene-stage) that deliberately runs past its
              cell. Its outer ring is studio backdrop, feathered into the
              scene colour, so the overflow reads as open space, not a box. */}
          <div className="relative hidden min-h-0 [container-type:size] md:block md:self-stretch">
            <div className="scene-stage absolute left-1/2 top-1/2 aspect-square -translate-x-1/2 -translate-y-1/2 lg:left-[56%]">
              <ScrollSequence
                ref={seq}
                sceneId={scene.id}
                steps={n}
                tiltScrub={scene.overlay ? 0.07 : 0}
                className="footage absolute inset-0 h-full w-full"
              />
            </div>
            {scene.overlay && (
              <TiltDragSurface>
                <TiltChip kind={scene.overlay} tone={tone} />
              </TiltDragSurface>
            )}
          </div>

          {first && children && <div className="mt-3 md:hidden">{children}</div>}
        </div>

        {/* progress dots */}
        <ol className="absolute right-4 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-2 md:flex" aria-hidden>
          {scene.steps.map((_, i) => (
            <li
              key={i}
              className={`w-1.5 rounded-full transition-all duration-500 ${i === step ? "h-8" : "h-1.5 opacity-40"} ${tone === "light" ? "bg-milk" : "bg-espresso"}`}
            />
          ))}
        </ol>

        {first && (
          <p
            className="eyebrow absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-cocoa md:block"
            style={{ opacity: "clamp(0, calc(1 - var(--p, 0) * 10), 1)" }}
            aria-hidden
          >
            Scroll to dip in ↓
          </p>
        )}
      </div>
    </section>
  );
}

function StepCaption({
  s,
  i,
  n,
  active,
  mobile,
  light,
}: {
  s: SceneStep;
  i: number;
  n: number;
  active: boolean;
  /** The one step phones show (see .scene-step in globals.css). */
  mobile: boolean;
  light: boolean;
}) {
  const addToCart = useAddToCart();
  return (
    <div className="scene-step" data-active={active} data-mobile={mobile} aria-hidden={!active}>
      <p className="flex items-baseline gap-3 text-base font-semibold md:text-lg">
        {/* The steps are a real sequence, so they are counted. Hidden on
            phones, which only ever show one. */}
        <span className={`hidden text-sm tabular-nums md:inline ${light ? "text-dough" : "text-caramel"}`}>
          {i + 1}/{n}
        </span>
        {s.label}
      </p>
      <p className={`mt-1.5 max-w-md text-base leading-relaxed md:text-lg ${light ? "text-milk/80" : "text-espresso/75"}`}>{s.body}</p>
      {s.cta && (
        <div className="mt-5 flex flex-wrap gap-2.5 md:mt-6 md:gap-3">
          {s.cta.map((c, k) =>
            c.action === "add" ? (
              <button
                key={k}
                type="button"
                tabIndex={active ? 0 : -1}
                onClick={() => addToCart(c.target, { openDrawer: true })}
                className={`btn max-md:min-h-11 max-md:px-4 max-md:py-2 max-md:text-sm ${light ? "bg-milk text-espresso hover:bg-white" : "btn-primary"}`}
              >
                {c.label}
              </button>
            ) : c.target.startsWith("#") ? (
              <a key={k} href={c.target} tabIndex={active ? 0 : -1} className="btn btn-ghost max-md:min-h-11 max-md:px-4 max-md:py-2 max-md:text-sm">
                {c.label}
              </a>
            ) : (
              <Link key={k} href={c.target} tabIndex={active ? 0 : -1} className="btn btn-ghost max-md:min-h-11 max-md:px-4 max-md:py-2 max-md:text-sm">
                {c.label}
              </Link>
            ),
          )}
        </div>
      )}
    </div>
  );
}
