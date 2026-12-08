"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import styles from "./sticker.module.scss";
import { useHeroBounds } from "./hero-stage";

// Decorative sticker: ticks once a second, wiggles on hover, can be dragged
// around the hero. Each layer owns one kind of motion so they never fight:
// outer div = position + intro (GSAP), middle = drag/hover (Motion),
// inner = the CSS tick.
export function Sticker({
  src,
  width,
  height,
  className,
  tilt = 0,
  swing = 8,
  offbeat = false,
}: {
  src: string;
  width: number;
  height: number;
  className?: string;
  tilt?: number;
  /** Degrees each side of centre for the tic-tac. */
  swing?: number;
  /** Tick on the other beat from the default. */
  offbeat?: boolean;
}) {
  const bounds = useHeroBounds();
  return (
    <div data-intro="sticker" aria-hidden className={cn("pointer-events-none absolute z-20", className)}>
      <motion.div
        drag
        dragConstraints={bounds}
        dragElastic={0.2}
        // Short glide after release instead of a long fling.
        dragTransition={{ power: 0.12, timeConstant: 180 }}
        initial={{ rotate: tilt }}
        whileHover={{ rotate: [tilt, tilt - 14, tilt + 10, tilt - 4, tilt], transition: { duration: 0.6 } }}
        whileDrag={{ scale: 1.15 }}
        data-cursor="grab"
        data-cursor-label="DRAG ME"
        data-cursor-accent="blush"
        className="pointer-events-auto cursor-grab touch-none select-none active:cursor-grabbing"
      >
        <div
          className={cn(styles.tick, offbeat && styles.offbeat)}
          style={{ "--swing": `${swing}deg` } as React.CSSProperties}
        >
          <Image src={src} alt="" width={width} height={height} unoptimized draggable={false} className="size-full" />
        </div>
      </motion.div>
    </div>
  );
}
