"use client";

import { MotionConfig } from "motion/react";

// reducedMotion="user": Motion turns off transform/layout animations for
// visitors with prefers-reduced-motion, keeping opacity/color fades.
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
