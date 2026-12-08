"use client";

import { createContext, useContext, useRef, type RefObject } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import heroStyles from "./hero.module.scss";

// Same beat as the stickers' tic-tac (half of $cycle in sticker.module.scss).
const BEAT_MS = 500;

const BoundsContext = createContext<RefObject<HTMLElement | null>>({ current: null });

// Stickers can be dragged anywhere inside the hero.
export const useHeroBounds = () => useContext(BoundsContext);

// Wraps the hero and plays the one intro sequence: photo arch reveals,
// headline lines rise, supporting copy fades in, stickers pop on. When it
// ends, the stickers' tic-tac (data-intro-done) and the headline boil start
// on the same beat; hovering a headline letter makes it jump.
// All of it is skipped for visitors who prefer reduced motion.
export function HeroStage({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_context, contextSafe) => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Headline letters, for the boil + hover pop.
        const split = SplitText.create("[data-boil]", { type: "words,chars", charsClass: heroStyles.char, aria: "none" });
        const chars = split.chars as HTMLElement[];

        // "Line boil": on every beat each letter snaps to a tiny new angle
        // and offset, no tweening, like hand-drawn frames.
        const boil = () => {
          for (const c of chars) {
            if (c.dataset.popping) continue;
            gsap.set(c, {
              rotate: gsap.utils.random(-2.5, 2.5),
              yPercent: gsap.utils.random(-2.5, 2.5),
              xPercent: gsap.utils.random(-2, 2),
            });
          }
        };
        let timer: number | undefined;

        // Hover/tap a letter: it jumps in a few choppy steps, then lands.
        const pop = contextSafe!((e: Event) => {
          const c = e.currentTarget as HTMLElement;
          if (c.dataset.popping) return;
          c.dataset.popping = "1";
          gsap
            .timeline({ onComplete: () => void delete c.dataset.popping })
            .to(c, { yPercent: -30, rotate: gsap.utils.random(-16, 16), scale: 1.18, duration: 0.2, ease: "steps(2)" })
            .to(c, { yPercent: 0, rotate: 0, scale: 1, xPercent: 0, duration: 0.3, ease: "steps(3)" });
        });
        chars.forEach((c) => c.addEventListener("pointerenter", pop));

        const tl = gsap.timeline({
          defaults: { ease: "power4.out" },
          // Stickers' tic-tac (CSS) and the boil start together once
          // everything has popped in.
          onComplete: () => {
            ref.current?.setAttribute("data-intro-done", "");
            boil();
            timer = window.setInterval(boil, BEAT_MS);
          },
        });
        tl.fromTo(
          "[data-intro=arch]",
          { clipPath: "inset(0% 0% 100% 0%)", autoAlpha: 1 },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut", clearProps: "clipPath" },
        );
        // The photo is optional (set in the CMS); zoom it only if it's there.
        const photo = ref.current?.querySelector("[data-intro=arch] img");
        if (photo) tl.fromTo(photo, { scale: 1.12 }, { scale: 1, duration: 1.5 }, "<");
        tl.fromTo("[data-intro=line]", { yPercent: 110, autoAlpha: 1 }, { yPercent: 0, duration: 0.9, stagger: 0.09 }, 0.3)
          .fromTo("[data-intro=fade]", { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08 }, "-=0.55")
          .fromTo(
            "[data-intro=sticker]",
            { scale: 0, rotate: -30, autoAlpha: 1 },
            { scale: 1, rotate: 0, duration: 0.75, ease: "back.out(2.2)", stagger: 0.07 },
            "-=0.65",
          );

        return () => {
          window.clearInterval(timer);
          chars.forEach((c) => c.removeEventListener("pointerenter", pop));
        };
      });
    },
    { scope: ref },
  );

  return (
    <BoundsContext value={ref}>
      <section ref={ref} id="top" className={className}>
        {children}
      </section>
    </BoundsContext>
  );
}
