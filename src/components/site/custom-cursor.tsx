"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { cn } from "@/lib/utils";
import styles from "./custom-cursor.module.scss";

type CursorVariant = "default" | "cta" | "grab" | "grabbing" | "play" | "portrait" | "card" | "text";
type AccentKey = "bulb" | "dino" | "violet" | "blush" | "sky" | "cobalt" | "paper" | "ink";
type CursorTheme = "light" | "dark";

interface CursorState {
  variant: CursorVariant;
  label: string;
  accent: AccentKey;
  theme: CursorTheme;
}

interface ClickBurst {
  id: number;
  x: number;
  y: number;
  dark: boolean;
  baseAngle: number;
}

const ACCENT_STYLES: Record<AccentKey, string> = {
  bulb: "bg-bulb text-ink",
  blush: "bg-blush text-ink",
  paper: "bg-paper text-ink",
  dino: "bg-dino text-paper",
  violet: "bg-violet text-paper",
  sky: "bg-sky text-paper",
  cobalt: "bg-cobalt text-paper",
  ink: "bg-ink text-paper",
};

const SPARK_COLORS = ["#fbc604", "#1e9a64", "#5c59ed", "#ffade3", "#098af5"] as const;
const COMET_COLORS = ["bg-bulb", "bg-blush", "bg-dino", "bg-sky"] as const;
const COMET_SIZES = [11, 8.5, 6.5, 5] as const;

const VALID_VARIANTS = new Set<CursorVariant>([
  "default",
  "cta",
  "grab",
  "grabbing",
  "play",
  "portrait",
  "card",
  "text",
]);

const VALID_ACCENTS = new Set<AccentKey>(["bulb", "dino", "violet", "blush", "sky", "cobalt", "paper", "ink"]);

const TEXT_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, [contenteditable="true"]';
const INTERACTIVE_SELECTOR = 'a[href], button, [role="button"]';

const noop = () => () => {};
const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
function subscribeFinePointer(cb: () => void) {
  const mql = window.matchMedia(FINE_POINTER_QUERY);
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}
const getFinePointerSnapshot = () => window.matchMedia(FINE_POINTER_QUERY).matches;
const useFinePointer = () => useSyncExternalStore(subscribeFinePointer, getFinePointerSnapshot, () => false);

function resolveTarget(el: Element | null): CursorState {
  const themeEl = el?.closest<HTMLElement>("[data-cursor-theme]");
  const theme: CursorTheme = themeEl?.dataset.cursorTheme === "dark" ? "dark" : "light";

  const cursorEl = el?.closest<HTMLElement>("[data-cursor]");
  if (cursorEl) {
    const rawVariant = cursorEl.dataset.cursor as CursorVariant | undefined;
    const rawAccent = cursorEl.dataset.cursorAccent as AccentKey | undefined;
    const variant: CursorVariant = rawVariant && VALID_VARIANTS.has(rawVariant) ? rawVariant : "cta";
    const accent: AccentKey = rawAccent && VALID_ACCENTS.has(rawAccent) ? rawAccent : "bulb";
    const label = cursorEl.dataset.cursorLabel ?? (variant === "cta" ? "OPEN" : "");
    return { variant, label, accent, theme };
  }

  if (el?.closest(TEXT_SELECTOR)) {
    return { variant: "text", label: "", accent: "ink", theme };
  }

  if (el?.closest(INTERACTIVE_SELECTOR)) {
    return { variant: "cta", label: "OPEN", accent: "bulb", theme };
  }

  return { variant: "default", label: "", accent: "bulb", theme };
}

function CursorCanvas() {
  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);

  const vx = useVelocity(rawX);
  const vy = useVelocity(rawY);
  const speed = useTransform([vx, vy], (values: number[]) => Math.hypot(values[0] ?? 0, values[1] ?? 0));
  const smoothSpeed = useSpring(speed, { stiffness: 320, damping: 30 });
  const trailScale = useTransform(smoothSpeed, [220, 950], [0, 1]);
  const trailOpacity = useTransform(smoothSpeed, [220, 600], [0, 0.92]);

  const rawTilt = useTransform(vx, [-1600, 0, 1600], [-18, 0, 18]);
  const nibTilt = useSpring(rawTilt, { stiffness: 320, damping: 24 });
  const starRotate = useMotionValue(0);

  // 4-stage spring chain for the kinetic sticker-bead comet trail.
  const t0x = useSpring(rawX, { stiffness: 520, damping: 32, mass: 0.35 });
  const t0y = useSpring(rawY, { stiffness: 520, damping: 32, mass: 0.35 });
  const t1x = useSpring(t0x, { stiffness: 420, damping: 30, mass: 0.45 });
  const t1y = useSpring(t0y, { stiffness: 420, damping: 30, mass: 0.45 });
  const t2x = useSpring(t1x, { stiffness: 330, damping: 28, mass: 0.55 });
  const t2y = useSpring(t1y, { stiffness: 330, damping: 28, mass: 0.55 });
  const t3x = useSpring(t2x, { stiffness: 250, damping: 26, mass: 0.65 });
  const t3y = useSpring(t2y, { stiffness: 250, damping: 26, mass: 0.65 });
  const cometPoints = [
    { x: t0x, y: t0y },
    { x: t1x, y: t1y },
    { x: t2x, y: t2y },
    { x: t3x, y: t3y },
  ];

  // Companion badge / sparkle star follows smoothly behind the nib.
  const badgeX = useSpring(rawX, { stiffness: 340, damping: 26, mass: 0.55 });
  const badgeY = useSpring(rawY, { stiffness: 340, damping: 26, mass: 0.55 });

  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [cursor, setCursor] = useState<CursorState>({
    variant: "default",
    label: "",
    accent: "bulb",
    theme: "light",
  });
  const [flip, setFlip] = useState({ x: false, y: false });
  const [sparkColorIdx, setSparkColorIdx] = useState(0);
  const [bursts, setBursts] = useState<ClickBurst[]>([]);

  const visibleRef = useRef(false);
  const cursorKeyRef = useRef("default||bulb|light");
  const currentCursorRef = useRef<CursorState>(cursor);
  const flipRef = useRef({ x: false, y: false });
  const draggingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const burstIdRef = useRef(0);
  const timersRef = useRef<Set<number>>(new Set());
  const pathname = usePathname();

  // Keep native cursor suppressed only while the custom cursor is visible.
  useEffect(() => {
    document.documentElement.classList.toggle("has-custom-cursor", visible);
  }, [visible]);

  // Re-evaluate the element under the stationary pointer after route changes.
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      draggingRef.current = false;
      setPressed(false);
      const pos = lastPosRef.current;
      const next = pos
        ? resolveTarget(document.elementFromPoint(pos.x, pos.y))
        : { variant: "default" as const, label: "", accent: "bulb" as const, theme: "light" as const };
      currentCursorRef.current = next;
      const key = `${next.variant}|${next.label}|${next.accent}|${next.theme}`;
      if (key !== cursorKeyRef.current) {
        cursorKeyRef.current = key;
        setCursor(next);
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pathname]);

  useEffect(() => {
    const timers = timersRef.current;

    const applyCursor = (next: CursorState) => {
      currentCursorRef.current = next;
      const key = `${next.variant}|${next.label}|${next.accent}|${next.theme}`;
      if (key !== cursorKeyRef.current) {
        cursorKeyRef.current = key;
        setCursor(next);
      }
    };

    const updateEdgeFlip = (clientX: number, clientY: number) => {
      const fx = clientX > window.innerWidth - 155;
      const fy = clientY > window.innerHeight - 72;
      if (fx !== flipRef.current.x || fy !== flipRef.current.y) {
        flipRef.current = { x: fx, y: fy };
        setFlip({ x: fx, y: fy });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;

      rawX.set(e.clientX);
      rawY.set(e.clientY);

      if (lastPosRef.current) {
        const dx = e.clientX - lastPosRef.current.x;
        const dy = e.clientY - lastPosRef.current.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.5) {
          starRotate.set(starRotate.get() + Math.min(dist * 0.45, 18));
        }
      }
      lastPosRef.current = { x: e.clientX, y: e.clientY };

      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }

      updateEdgeFlip(e.clientX, e.clientY);

      const targetEl = e.target instanceof Element ? e.target : document.elementFromPoint(e.clientX, e.clientY);
      const resolved = resolveTarget(targetEl);

      if (draggingRef.current) {
        applyCursor({ variant: "grabbing", label: "MOVE!", accent: "bulb", theme: resolved.theme });
      } else {
        applyCursor(resolved);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;

      rawX.set(e.clientX);
      rawY.set(e.clientY);
      updateEdgeFlip(e.clientX, e.clientY);
      setPressed(true);

      const targetEl = e.target instanceof Element ? e.target : document.elementFromPoint(e.clientX, e.clientY);
      const resolved = resolveTarget(targetEl);

      if (resolved.variant === "grab") {
        draggingRef.current = true;
        applyCursor({ variant: "grabbing", label: "MOVE!", accent: "bulb", theme: resolved.theme });
      }

      if (e.button === 0) {
        setSparkColorIdx((idx) => (idx + 1) % SPARK_COLORS.length);
        const id = ++burstIdRef.current;
        const burst: ClickBurst = {
          id,
          x: e.clientX,
          y: e.clientY,
          dark: resolved.theme === "dark",
          baseAngle: (id * 47) % 360,
        };
        setBursts((prev) => [...prev.slice(-3), burst]);
        const timer = window.setTimeout(() => {
          timers.delete(timer);
          setBursts((prev) => prev.filter((item) => item.id !== id));
        }, 560);
        timers.add(timer);
      }
    };

    const endPress = (e?: PointerEvent) => {
      if (e && e.pointerType === "touch") return;
      setPressed(false);
      if (draggingRef.current) {
        draggingRef.current = false;
        const pos = e ? { x: e.clientX, y: e.clientY } : lastPosRef.current;
        if (pos) {
          applyCursor(resolveTarget(document.elementFromPoint(pos.x, pos.y)));
        }
      }
    };

    const hideCursor = () => {
      if (visibleRef.current) {
        visibleRef.current = false;
        setVisible(false);
      }
      setPressed(false);
      draggingRef.current = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", endPress, { passive: true });
    window.addEventListener("pointercancel", endPress, { passive: true });
    window.addEventListener("blur", hideCursor);
    document.documentElement.addEventListener("pointerleave", hideCursor);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", endPress);
      window.removeEventListener("pointercancel", endPress);
      window.removeEventListener("blur", hideCursor);
      document.documentElement.removeEventListener("pointerleave", hideCursor);
      document.documentElement.classList.remove("has-custom-cursor");
      for (const timer of timers) {
        window.clearTimeout(timer);
      }
      timers.clear();
    };
  }, [rawX, rawY, starRotate]);

  const isDark = cursor.theme === "dark";
  const showBadge = cursor.variant !== "default" && cursor.variant !== "text" && cursor.label.length > 0;

  return createPortal(
    <div id="site-cursor-root" aria-hidden="true" className={styles.root}>
      {/* Click "Sticker-Confetti Ink Stamp" bursts */}
      <AnimatePresence>
        {bursts.map((burst) => (
          <div
            key={burst.id}
            className="pointer-events-none fixed top-0 left-0"
            style={{ transform: `translate3d(${burst.x}px, ${burst.y}px, 0)` }}
          >
            <motion.span
              initial={{ scale: 0.25, opacity: 0.95 }}
              animate={{ scale: 2.25, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "block size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2",
                burst.dark ? "border-paper" : "border-ink",
              )}
            />
            {SPARK_COLORS.map((color, idx) => {
              const angleRad = ((burst.baseAngle + idx * 72) * Math.PI) / 180;
              const dist = idx % 2 === 0 ? 40 : 30;
              const tx = Math.cos(angleRad) * dist;
              const ty = Math.sin(angleRad) * dist;
              return (
                <motion.span
                  key={color}
                  initial={{ x: 0, y: 0, scale: 0.5, rotate: 0, opacity: 1 }}
                  animate={{
                    x: tx,
                    y: ty,
                    scale: [0.5, 1.15, 0],
                    rotate: idx % 2 === 0 ? 110 : -110,
                    opacity: [1, 1, 0],
                  }}
                  transition={{ duration: 0.5, times: [0, 0.45, 1], ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    "block -translate-x-1/2 -translate-y-1/2 border-[1.5px]",
                    idx % 2 === 0 ? "size-3 rounded-full" : "size-2.5 rotate-45 rounded-[2px]",
                    burst.dark ? "border-paper" : "border-ink",
                  )}
                  style={{ backgroundColor: color, position: "absolute", top: 0, left: 0 }}
                />
              );
            })}
          </div>
        ))}
      </AnimatePresence>

      {/* Kinetic sticker-bead comet trail (visible only during fast swipes) */}
      {visible &&
        cometPoints.map((pt, idx) => {
          const size = COMET_SIZES[idx];
          return (
            <motion.div
              key={COMET_COLORS[idx]}
              style={{
                x: pt.x,
                y: pt.y,
                scale: trailScale,
                opacity: trailOpacity,
                width: size,
                height: size,
                marginLeft: 6,
                marginTop: 10,
              }}
              className={cn(
                "pointer-events-none fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px]",
                COMET_COLORS[idx],
                isDark ? "border-paper" : "border-ink",
              )}
            />
          );
        })}

      {/* Stop-motion dashed halo when hovering the boiling headline */}
      <motion.div
        style={{ x: rawX, y: rawY }}
        animate={{ opacity: visible && cursor.variant === "play" ? 1 : 0, scale: cursor.variant === "play" ? 1 : 0.6 }}
        transition={{ type: "spring", stiffness: 360, damping: 24 }}
        className="pointer-events-none fixed top-0 left-0"
      >
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          className={cn("-translate-x-1/2 -translate-y-1/2", styles.boilRing)}
        >
          <circle
            cx="24"
            cy="24"
            r="20"
            stroke={isDark ? "#deddd8" : "#24201e"}
            strokeWidth="2"
            strokeDasharray="6 5"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>

      {/* Spring-following morphing companion (sparkle star or sticker pill) */}
      <motion.div
        style={{ x: badgeX, y: badgeY }}
        animate={{ opacity: visible && cursor.variant !== "text" ? 1 : 0 }}
        transition={{ duration: 0.14 }}
        className="pointer-events-none fixed top-0 left-0"
      >
        <div
          className="grid"
          style={{
            transform: `translate(${flip.x ? "calc(-100% - 14px)" : "20px"}, ${flip.y ? "calc(-100% - 10px)" : "20px"})`,
          }}
        >
          <AnimatePresence>
            {showBadge ? (
              <motion.div
                key="cursor-pill"
                initial={{ scale: 0.55, opacity: 0, rotate: -10 }}
                animate={{
                  scale: pressed ? 0.92 : 1,
                  opacity: 1,
                  rotate: cursor.variant === "grabbing" ? 3 : -3,
                }}
                exit={{ scale: 0.65, opacity: 0, rotate: 6, transition: { duration: 0.09 } }}
                transition={{ type: "spring", stiffness: 540, damping: 24 }}
                className={cn(
                  "col-start-1 row-start-1 flex items-center gap-1.5 rounded-full border-2 px-3 py-1 font-display text-sm tracking-wider whitespace-nowrap uppercase transition-colors duration-150",
                  ACCENT_STYLES[cursor.accent],
                  isDark ? "border-paper" : "border-ink",
                  isDark ? styles.stickerShadowDark : styles.stickerShadow,
                )}
              >
                <span
                  className={cn(
                    "size-2 rounded-full border",
                    isDark ? "border-paper bg-ink" : "border-ink bg-paper",
                  )}
                />
                <motion.span
                  key={cursor.label}
                  initial={{ scale: 0.85, opacity: 0.5 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 620, damping: 24 }}
                >
                  {cursor.label}
                </motion.span>
              </motion.div>
            ) : (
              cursor.variant === "default" && (
                <motion.div
                  key="sparkle-star"
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: pressed ? 1.35 : 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0, transition: { duration: 0.08 } }}
                  transition={{ type: "spring", stiffness: 480, damping: 24 }}
                  className="col-start-1 row-start-1"
                >
                  <motion.svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    style={{ rotate: starRotate }}
                  >
                    <path
                      d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4L12 1.5Z"
                      fill={SPARK_COLORS[sparkColorIdx]}
                      stroke={isDark ? "#deddd8" : "#24201e"}
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                  </motion.svg>
                </motion.div>
              )
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Precision Ink Nib (zero-lag pointer tip) */}
      <motion.div
        style={{
          x: rawX,
          y: rawY,
          rotate: cursor.variant === "text" ? 0 : nibTilt,
          transformOrigin: cursor.variant === "text" ? "center center" : "2px 2px",
        }}
        animate={{
          opacity: visible ? 1 : 0,
          scale: pressed ? 0.8 : 1,
        }}
        transition={{
          opacity: { duration: 0.12 },
          scale: { type: "spring", stiffness: 600, damping: 26 },
        }}
        className="pointer-events-none fixed top-0 left-0"
      >
        {cursor.variant === "text" ? (
          <svg width="16" height="24" viewBox="0 0 16 24" fill="none" className="-translate-x-1/2 -translate-y-1/2">
            <path
              d="M4 3H12M8 3V21M4 21H12"
              stroke={isDark ? "#deddd8" : "#24201e"}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg
            width="26"
            height="26"
            viewBox="0 0 26 26"
            fill="none"
            className="-translate-x-[2px] -translate-y-[2px]"
          >
            <path
              d="M2.5 2.5L10.5 23L13.8 14.2L22.5 10.8L2.5 2.5Z"
              fill={isDark ? "#deddd8" : "#24201e"}
              stroke={isDark ? "#24201e" : "#deddd8"}
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </motion.div>
    </div>,
    document.body,
  );
}

export function CustomCursor() {
  const mounted = useMounted();
  const finePointer = useFinePointer();
  const prefersReduced = useReducedMotion();

  if (!mounted || !finePointer || prefersReduced) return null;
  return <CursorCanvas />;
}
