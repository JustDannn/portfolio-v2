"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import {
  ActivityIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CpuIcon,
  LayersIcon,
  SmileIcon,
  SparklesIcon,
  StarIcon,
  XIcon,
  ZapIcon,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";
import type { ProjectCategory } from "@/lib/cms/constants";
import { cn } from "@/lib/utils";
import styles from "./latest-work.module.scss";

export interface WorkCardItem {
  id: string;
  category: ProjectCategory;
  isPlaceholder: boolean;
  title: string | null;
  slug: string | null;
  summary: string | null;
  year: number | null;
  role: string | null;
  client: string | null;
  problem: string | null;
  solution: string | null;
  result: string | null;
  liveUrl: string | null;
  repoUrl: string | null;
  coverSrc: string | null;
  stack: string[];
}

function makePlaceholders(category: ProjectCategory): WorkCardItem[] {
  return Array.from({ length: 12 }, (_, idx) => ({
    id: `placeholder-${category}-${idx + 1}`,
    category,
    isPlaceholder: true,
    title: null,
    slug: null,
    summary: null,
    year: null,
    role: null,
    client: null,
    problem: null,
    solution: null,
    result: null,
    liveUrl: null,
    repoUrl: null,
    coverSrc: null,
    stack: [],
  }));
}

const WEB_PLACEHOLDERS = makePlaceholders("web");
const DS_PLACEHOLDERS = makePlaceholders("ds");

type AccentKey = "bulb" | "blush" | "dino" | "sky" | "violet";

const ACCENT_MAP: Record<AccentKey, { bgClass: string; textClass: string; hex: string }> = {
  bulb: { bgClass: "bg-bulb", textClass: "text-ink", hex: "#fbc604" },
  blush: { bgClass: "bg-blush", textClass: "text-ink", hex: "#ffade3" },
  dino: { bgClass: "bg-dino", textClass: "text-paper", hex: "#1e9a64" },
  sky: { bgClass: "bg-sky", textClass: "text-paper", hex: "#098af5" },
  violet: { bgClass: "bg-violet", textClass: "text-paper", hex: "#5c59ed" },
};

const WEB_PLACEHOLDER_TONES = [
  "#e3e2dd",
  "#d7d6d0",
  "#ebeae5",
  "#d0cfc9",
  "#dfded9",
  "#d4d3cd",
] as const;

const DS_PLACEHOLDER_TONES = [
  "#dce8f7",
  "#cfdef2",
  "#e5effb",
  "#c6d7ee",
  "#d5e3f5",
  "#ccdbf0",
] as const;

const CARD_CURSOR_ACCENTS: AccentKey[] = ["bulb", "dino", "blush", "sky", "violet"];
const CARD_TILTS = [-4.5, 3, -2, 4, -3.5, 2.5, -2.5, 4.5, -4, 2.5, -1.5, 3.5] as const;
const CARD_STAGGERS = [-16, 20, -8, 22, -20, 12, -12, 20, -18, 14, -6, 18] as const;

type BadgeIconKey = "sparkles" | "zap" | "star" | "arrow" | "layers" | "smile" | "cpu" | "activity";

interface BadgeConfig {
  pos: "top-left" | "top-right" | "top-center";
  tilt: number;
  accent: AccentKey;
  tag: string;
  icon: BadgeIconKey;
}

const WEB_BADGE_CONFIGS: Record<number, BadgeConfig> = {
  0: { pos: "top-left", tilt: -6, accent: "bulb", tag: "fresh", icon: "sparkles" },
  2: { pos: "top-right", tilt: 5, accent: "blush", tag: "snappy", icon: "zap" },
  3: { pos: "top-center", tilt: -4, accent: "dino", tag: "fav", icon: "star" },
  5: { pos: "top-left", tilt: 6, accent: "sky", tag: "peek", icon: "arrow" },
  7: { pos: "top-right", tilt: -5, accent: "violet", tag: "craft", icon: "layers" },
  9: { pos: "top-center", tilt: 4, accent: "bulb", tag: "fun", icon: "smile" },
  10: { pos: "top-left", tilt: -6, accent: "dino", tag: "live", icon: "activity" },
};

const DS_BADGE_CONFIGS: Record<number, BadgeConfig> = {
  0: { pos: "top-left", tilt: -6, accent: "dino", tag: "model", icon: "cpu" },
  2: { pos: "top-right", tilt: 5, accent: "sky", tag: "pipeline", icon: "zap" },
  3: { pos: "top-center", tilt: -4, accent: "violet", tag: "insight", icon: "star" },
  5: { pos: "top-left", tilt: 6, accent: "bulb", tag: "explore", icon: "arrow" },
  7: { pos: "top-right", tilt: -5, accent: "blush", tag: "viz", icon: "layers" },
  9: { pos: "top-center", tilt: 4, accent: "dino", tag: "neural", icon: "sparkles" },
  10: { pos: "top-left", tilt: -6, accent: "sky", tag: "metrics", icon: "activity" },
};

function BadgeIcon({ kind }: { kind: BadgeIconKey }) {
  const cls = "size-3 shrink-0";
  switch (kind) {
    case "sparkles":
      return <SparklesIcon className={cls} aria-hidden />;
    case "zap":
      return <ZapIcon className={cls} aria-hidden />;
    case "star":
      return <StarIcon className={cls} aria-hidden />;
    case "arrow":
      return <ArrowUpRightIcon className={cls} aria-hidden />;
    case "layers":
      return <LayersIcon className={cls} aria-hidden />;
    case "smile":
      return <SmileIcon className={cls} aria-hidden />;
    case "cpu":
      return <CpuIcon className={cls} aria-hidden />;
    case "activity":
      return <ActivityIcon className={cls} aria-hidden />;
  }
}

const WAVEFORM_BARS = [
  { color: "bg-bulb", factor: 1.0, scaleCap: 1.55 },
  { color: "bg-dino", factor: 1.3, scaleCap: 1.85 },
  { color: "bg-blush", factor: 1.65, scaleCap: 2.1 },
  { color: "bg-sky", factor: 1.9, scaleCap: 2.25 },
  { color: "bg-violet", factor: 1.55, scaleCap: 2.0 },
  { color: "bg-cobalt", factor: 1.25, scaleCap: 1.75 },
  { color: "bg-bulb", factor: 0.95, scaleCap: 1.5 },
] as const;

const DS_WAVEFORM_BARS = [
  { color: "bg-[#2fd08a]", factor: 1.0, scaleCap: 1.55 },
  { color: "bg-sky", factor: 1.3, scaleCap: 1.85 },
  { color: "bg-violet", factor: 1.65, scaleCap: 2.1 },
  { color: "bg-blush", factor: 1.9, scaleCap: 2.25 },
  { color: "bg-[#2fd08a]", factor: 1.55, scaleCap: 2.0 },
  { color: "bg-sky", factor: 1.25, scaleCap: 1.75 },
  { color: "bg-[#2fd08a]", factor: 0.95, scaleCap: 1.5 },
] as const;

const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

const noop = () => () => {};
const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

const DESKTOP_STEP_QUERY = "(min-width: 640px)";
function subscribeStepQuery(cb: () => void) {
  const mql = window.matchMedia(DESKTOP_STEP_QUERY);
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}
const getCardStepSnapshot = () => (window.matchMedia(DESKTOP_STEP_QUERY).matches ? 262 : 212);
const useCardStep = () => useSyncExternalStore(subscribeStepQuery, getCardStepSnapshot, () => 262);

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(cb: () => void) {
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}
const getReducedMotionSnapshot = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
const usePrefersReducedMotion = () =>
  useSyncExternalStore(subscribeReducedMotion, getReducedMotionSnapshot, () => false);

function getCardMeta(index: number, category: ProjectCategory = "web") {
  const cursorAccent = CARD_CURSOR_ACCENTS[index % CARD_CURSOR_ACCENTS.length];
  const baseTilt = CARD_TILTS[index % CARD_TILTS.length];
  const baseStagger = CARD_STAGGERS[index % CARD_STAGGERS.length];
  const tones = category === "ds" ? DS_PLACEHOLDER_TONES : WEB_PLACEHOLDER_TONES;
  const tone = tones[index % tones.length];
  const isWide = index % 2 === 1;
  const badges = category === "ds" ? DS_BADGE_CONFIGS : WEB_BADGE_CONFIGS;
  const badge = badges[index] ?? null;
  return { cursorAccent, baseTilt, baseStagger, tone, isWide, badge };
}

function PopBubble({
  config,
  label,
  show,
  isHovered,
}: {
  config: BadgeConfig;
  label: string;
  show: boolean;
  isHovered: boolean;
}) {
  const style = ACCENT_MAP[config.accent];
  const posClass =
    config.pos === "top-left"
      ? "left-3 sm:left-4"
      : config.pos === "top-right"
        ? "right-3 sm:right-4"
        : "left-1/2 -translate-x-1/2";

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ scale: 0, y: 12, opacity: 0, rotate: config.tilt * 1.4 }}
          animate={{
            scale: isHovered ? 1.12 : 1,
            y: isHovered ? -6 : 0,
            opacity: 1,
            rotate: isHovered ? -config.tilt : config.tilt,
          }}
          exit={{ scale: 0.4, y: 8, opacity: 0, transition: { duration: 0.14 } }}
          transition={{ type: "spring", stiffness: 520, damping: 20 }}
          className={cn("pointer-events-none absolute -top-9 z-30 sm:-top-10", posClass)}
        >
          <div
            className={cn(
              "relative inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold tracking-wide whitespace-nowrap shadow-[0_6px_16px_rgba(0,0,0,0.35)] sm:text-[0.8rem]",
              style.bgClass,
              style.textClass,
            )}
          >
            <BadgeIcon kind={config.icon} />
            <span>{label}</span>
            <svg
              width="10"
              height="6"
              viewBox="0 0 10 6"
              fill="none"
              aria-hidden
              className="absolute -bottom-[5px] left-1/2 -translate-x-1/2"
            >
              <path d="M0 0L5 6L10 0H0Z" fill={style.hex} />
            </svg>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CardSurface({ item, index }: { item: WorkCardItem; index: number }) {
  const { tone, isWide } = getCardMeta(index, item.category);

  if (item.isPlaceholder) {
    return (
      <div
        className={cn("w-full", isWide ? "aspect-[5/6]" : "aspect-[4/5]")}
        style={{ backgroundColor: tone }}
      />
    );
  }

  return (
    <div
      className={cn(
        "relative flex w-full flex-col justify-end bg-paper text-ink",
        isWide ? "aspect-[5/6]" : "aspect-[4/5]",
      )}
    >
      {item.coverSrc ? (
        <Image
          src={item.coverSrc}
          alt={item.title ?? "Project preview"}
          fill
          sizes="(min-width: 640px) 274px, 224px"
          draggable={false}
          className="object-cover object-center transition-transform duration-300 group-hover/card:scale-105"
        />
      ) : (
        <div className="absolute inset-0" style={{ backgroundColor: tone }} />
      )}
      <div className="pointer-events-none relative z-10 bg-ink p-3.5 text-paper">
        {item.year && (
          <span className="text-xs font-medium tracking-wide text-bulb">{item.year}</span>
        )}
        {item.title && (
          <h3 className="mt-0.5 line-clamp-2 font-display text-lg leading-tight tracking-wide uppercase">
            {item.title}
          </h3>
        )}
      </div>
    </div>
  );
}

function WaveCard({
  item,
  index,
  step,
  deckX,
  wave,
  activeIndex,
  hoveredIndex,
  onHoverStart,
  onHoverEnd,
  onOpen,
}: {
  item: WorkCardItem;
  index: number;
  step: number;
  deckX: MotionValue<number>;
  wave: MotionValue<number>;
  activeIndex: number;
  hoveredIndex: number | null;
  onHoverStart: (index: number) => void;
  onHoverEnd: (index: number) => void;
  onOpen: (index: number) => void;
}) {
  const { cursorAccent, baseTilt, baseStagger, isWide, badge } = getCardMeta(index, item.category);
  const baseX = index * step;

  const relX = useTransform(deckX, (dx) => baseX + dx);
  const rotateY = useTransform([relX, wave], (values: number[]) => {
    const rx = values[0] ?? 0;
    const w = values[1] ?? 0;
    return clamp(-rx * 0.022 + w * 0.011, -34, 34);
  });
  const waveY = useTransform([relX, wave], (values: number[]) => {
    const rx = values[0] ?? 0;
    const w = values[1] ?? 0;
    const ripple = Math.sin(rx * 0.0055) * Math.min(Math.abs(w) * 0.06, 64);
    const arc = Math.abs(rx) * 0.024;
    return baseStagger + ripple + arc;
  });
  const rotateZ = useTransform(wave, (w) => baseTilt + clamp(w * 0.0055, -8.5, 8.5));
  const scale = useTransform(relX, [-920, 0, 920], [0.85, 1.03, 0.85]);

  const isHovered = hoveredIndex === index;
  const isNeighbor = hoveredIndex !== null && Math.abs(hoveredIndex - index) === 1;
  const neighborOffset = isNeighbor ? (index < hoveredIndex ? -22 : 22) : 0;
  const zIndex = isHovered ? 35 : Math.max(1, 24 - Math.abs(index - activeIndex));

  const showBubble = Boolean(badge && (Math.abs(index - activeIndex) <= 1 || isHovered));
  const bubbleLabel = badge
    ? !item.isPlaceholder && item.stack[0]
      ? item.stack[0]
      : !item.isPlaceholder && item.year
        ? String(item.year)
        : badge.tag
    : "";

  return (
    <motion.div
      style={{
        x: relX,
        y: waveY,
        rotateY,
        rotateZ,
        scale,
        zIndex,
      }}
      className="pointer-events-none absolute top-1/2 left-1/2"
    >
      <div className="-translate-x-1/2 -translate-y-1/2">
        <motion.div
          animate={
            isHovered
              ? { rotate: -baseTilt, y: -22, scale: 1.06, x: 0 }
              : { rotate: 0, y: 0, scale: 1, x: neighborOffset }
          }
          transition={{ type: "spring", stiffness: 380, damping: 24 }}
          className="relative"
        >
          {badge && (
            <PopBubble config={badge} label={bubbleLabel} show={showBubble} isHovered={isHovered} />
          )}

          <motion.button
            type="button"
            onClick={() => onOpen(index)}
            onPointerEnter={() => onHoverStart(index)}
            onPointerLeave={() => onHoverEnd(index)}
            onFocus={() => onHoverStart(index)}
            onBlur={() => onHoverEnd(index)}
            whileTap={{ scale: 0.96 }}
            aria-label={item.isPlaceholder ? `Work preview frame ${index + 1}` : (item.title ?? `Project ${index + 1}`)}
            data-cursor="cta"
            data-cursor-label={item.isPlaceholder ? "PEEK" : "VIEW"}
            data-cursor-accent={cursorAccent}
            className={cn(
              "group/card pointer-events-auto block overflow-hidden rounded-[1.35rem] text-left focus-visible:outline-paper sm:rounded-[1.75rem]",
              isWide ? "w-[216px] sm:w-[270px]" : "w-[204px] sm:w-[254px]",
              styles.cardClean,
            )}
          >
            <CardSurface item={item} index={index} />
          </motion.button>
        </motion.div>
      </div>
    </motion.div>
  );
}

function WaveformBar({
  color,
  factor,
  scaleCap,
  wave,
}: {
  color: string;
  factor: number;
  scaleCap: number;
  wave: MotionValue<number>;
}) {
  const scaleY = useTransform(wave, (w) => 0.35 + Math.min((Math.abs(w) / 1400) * factor, scaleCap - 0.35));
  return <motion.span style={{ scaleY }} className={cn("h-5 w-1.5 origin-bottom rounded-full", color)} aria-hidden />;
}

function KineticBurst({
  scrollYProgress,
  wave,
  isDs,
}: {
  scrollYProgress: MotionValue<number>;
  wave: MotionValue<number>;
  isDs: boolean;
}) {
  const rotate = useTransform([scrollYProgress, wave], (values: number[]) => {
    const p = values[0] ?? 0;
    const w = values[1] ?? 0;
    return p * 260 + clamp(w * 0.04, -35, 35);
  });

  const fill = isDs ? "#2fd08a" : "#fbc604";
  const stroke = isDs ? "#0c1528" : "#24201e";

  return (
    <motion.svg
      style={{ rotate }}
      width="48"
      height="48"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden
      className="size-9 shrink-0 sm:size-12"
    >
      <path
        d="M32 3L38.4 18.8L54.6 11.8L46.4 27.6L61 32L46.4 36.4L54.6 52.2L38.4 45.2L32 61L25.6 45.2L9.4 52.2L17.6 36.4L3 32L17.6 27.6L9.4 11.8L25.6 18.8L32 3Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="3"
        strokeLinejoin="round"
        className="transition-colors duration-300"
      />
      <circle cx="32" cy="32" r="6" fill={stroke} />
    </motion.svg>
  );
}

function CategoryToggle({
  category,
  onChange,
  reduce,
}: {
  category: ProjectCategory;
  onChange: (next: ProjectCategory) => void;
  reduce: boolean;
}) {
  const isDs = category === "ds";
  const options: { id: ProjectCategory; label: string; activeClass: string; activeText: string; cursorAccent: AccentKey }[] = [
    { id: "web", label: "Web", activeClass: "bg-bulb", activeText: "text-ink", cursorAccent: "bulb" },
    { id: "ds", label: "Data Science", activeClass: "bg-[#2fd08a]", activeText: "text-[#0c1528]", cursorAccent: "dino" },
  ];

  return (
    <div
      role="group"
      aria-label="Filter work by category"
      className={cn(
        "inline-flex w-fit items-center gap-1 rounded-full border-2 p-1 transition-colors duration-300",
        isDs ? "border-[#eff4ff]/25 bg-[#eff4ff]/5" : "border-paper/25 bg-paper/5",
      )}
    >
      {options.map((opt) => {
        const active = category === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            data-cursor="cta"
            data-cursor-label={opt.id === "web" ? "WEB" : "DS / AI"}
            data-cursor-accent={opt.cursorAccent}
            className={cn(
              "relative rounded-full px-4 py-1.5 font-display text-sm tracking-wide uppercase transition-colors sm:px-5 sm:text-base",
              active ? opt.activeText : isDs ? "text-[#eff4ff]/75 hover:text-[#eff4ff]" : "text-paper/75 hover:text-paper",
            )}
          >
            {active && (
              <motion.span
                layoutId="work-category-pill"
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 32 }}
                className={cn("absolute inset-0 rounded-full", opt.activeClass)}
                aria-hidden
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function WorkModal({
  items,
  selectedIndex,
  onClose,
  onSelect,
}: {
  items: WorkCardItem[];
  selectedIndex: number | null;
  onClose: () => void;
  onSelect: (index: number) => void;
}) {
  const mounted = useMounted();
  const reduce = usePrefersReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);

  const item = selectedIndex !== null ? items[selectedIndex] : null;
  const isDs = item?.category === "ds";
  const tone =
    selectedIndex !== null
      ? getCardMeta(selectedIndex, item?.category).tone
      : WEB_PLACEHOLDER_TONES[0];
  const detailHref = item ? `/work/${item.isPlaceholder ? item.id : (item.slug ?? item.id)}` : null;

  useEffect(() => {
    if (selectedIndex === null) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight") {
        onSelect((selectedIndex + 1) % items.length);
      } else if (e.key === "ArrowLeft") {
        onSelect((selectedIndex - 1 + items.length) % items.length);
      }
    };

    document.addEventListener("keydown", onKey);
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    const background = Array.from(document.body.children).filter(
      (el) => el.id !== "site-work-modal-root" && el.id !== "site-cursor-root" && !el.hasAttribute("inert"),
    );
    const opener = document.activeElement as HTMLElement | null;
    background.forEach((el) => el.setAttribute("inert", ""));
    closeRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      root.style.overflow = prevOverflow;
      background.forEach((el) => el.removeAttribute("inert"));
      opener?.focus();
    };
  }, [selectedIndex, items.length, onClose, onSelect]);

  if (!mounted) return null;

  return createPortal(
    <div id="site-work-modal-root">
      <AnimatePresence>
        {item && selectedIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={item.isPlaceholder ? "Work frame preview" : (item.title ?? "Project details")}
            data-cursor-theme="dark"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/85 p-4 backdrop-blur-xs sm:p-8"
          >
            <motion.div
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12, transition: { duration: 0.14 } }}
              transition={{ type: "spring", stiffness: 360, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className={cn(
                "relative max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border-2 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:p-7",
                isDs
                  ? "border-[#eff4ff]/20 bg-[#111c33] text-[#eff4ff]"
                  : "border-paper/20 bg-ink text-paper",
              )}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelect((selectedIndex - 1 + items.length) % items.length)}
                    aria-label="Previous item"
                    data-cursor="cta"
                    data-cursor-label="PREV"
                    data-cursor-accent="sky"
                    className={cn(
                      "grid size-10 place-items-center rounded-full border-2 transition-colors",
                      isDs
                        ? "border-[#eff4ff] bg-[#111c33] text-[#eff4ff] hover:bg-[#eff4ff] hover:text-[#111c33]"
                        : "border-paper bg-ink text-paper hover:bg-paper hover:text-ink",
                    )}
                  >
                    <ArrowLeftIcon className="size-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelect((selectedIndex + 1) % items.length)}
                    aria-label="Next item"
                    data-cursor="cta"
                    data-cursor-label="NEXT"
                    data-cursor-accent="dino"
                    className={cn(
                      "grid size-10 place-items-center rounded-full border-2 transition-colors",
                      isDs
                        ? "border-[#eff4ff] bg-[#111c33] text-[#eff4ff] hover:bg-[#eff4ff] hover:text-[#111c33]"
                        : "border-paper bg-ink text-paper hover:bg-paper hover:text-ink",
                    )}
                  >
                    <ArrowRightIcon className="size-4" aria-hidden />
                  </button>
                </div>

                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  data-cursor="cta"
                  data-cursor-label="CLOSE"
                  data-cursor-accent="blush"
                  className={cn(
                    "flex h-10 items-center gap-2 rounded-full px-4 font-display text-sm tracking-wide uppercase transition-transform hover:-rotate-2",
                    isDs ? "bg-[#eff4ff] text-[#111c33]" : "bg-paper text-ink",
                  )}
                >
                  Close
                  <XIcon className="size-4" aria-hidden />
                </button>
              </div>

              {item.isPlaceholder ? (
                <div className="group/cover relative mt-5 aspect-[4/3] w-full overflow-hidden rounded-[1.5rem] shadow-[0_18px_40px_rgba(0,0,0,0.4)]">
                  <div className="size-full" style={{ backgroundColor: tone }} />
                  {detailHref && (
                    <div className="absolute inset-0 flex items-center justify-center bg-ink/30 opacity-100 transition-opacity duration-200 sm:bg-ink/40 sm:opacity-0 sm:group-hover/cover:opacity-100 sm:group-focus-within/cover:opacity-100">
                      <Link
                        href={detailHref}
                        onClick={onClose}
                        data-cursor="cta"
                        data-cursor-label="OPEN CASE"
                        data-cursor-accent={isDs ? "dino" : "bulb"}
                        className={cn(
                          "inline-flex h-12 items-center gap-2.5 rounded-full border-2 px-6 font-display text-lg tracking-wide uppercase transition-transform hover:-rotate-2",
                          isDs
                            ? "border-[#0c1528] bg-[#2fd08a] text-[#0c1528] shadow-[4px_4px_0_#0c1528]"
                            : "border-ink bg-bulb text-ink shadow-[4px_4px_0_var(--color-ink)]",
                        )}
                      >
                        See details
                        <ArrowUpRightIcon className="size-5" aria-hidden />
                      </Link>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-5 space-y-5">
                  <div className="group/cover relative aspect-[16/10] w-full overflow-hidden rounded-[1.5rem] bg-paper">
                    {item.coverSrc ? (
                      <Image
                        src={item.coverSrc}
                        alt={item.title ?? "Project screenshot"}
                        fill
                        sizes="(min-width: 640px) 620px, 100vw"
                        className="object-cover transition-transform duration-300 group-hover/cover:scale-105"
                      />
                    ) : (
                      <div className="size-full" style={{ backgroundColor: tone }} />
                    )}
                    {detailHref && (
                      <div className="absolute inset-0 flex items-center justify-center bg-ink/35 opacity-100 transition-opacity duration-200 sm:bg-ink/45 sm:opacity-0 sm:group-hover/cover:opacity-100 sm:group-focus-within/cover:opacity-100">
                        <Link
                          href={detailHref}
                          onClick={onClose}
                          data-cursor="cta"
                          data-cursor-label="OPEN CASE"
                          data-cursor-accent={isDs ? "dino" : "bulb"}
                          className={cn(
                            "inline-flex h-12 items-center gap-2.5 rounded-full border-2 px-6 font-display text-lg tracking-wide uppercase transition-transform hover:-rotate-2",
                            isDs
                              ? "border-[#0c1528] bg-[#2fd08a] text-[#0c1528] shadow-[4px_4px_0_#0c1528]"
                              : "border-ink bg-bulb text-ink shadow-[4px_4px_0_var(--color-ink)]",
                          )}
                        >
                          See details
                          <ArrowUpRightIcon className="size-5" aria-hidden />
                        </Link>
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-paper/75">
                      {item.year && <span>{item.year}</span>}
                      {item.role && <span>{item.role}</span>}
                      {item.client && <span>{item.client}</span>}
                    </div>
                    {item.title && (
                      <h3 className="mt-2 font-display text-3xl leading-tight tracking-wide text-paper uppercase sm:text-4xl">
                        {item.title}
                      </h3>
                    )}
                    {item.summary && <p className="mt-2 text-base leading-relaxed text-paper/85">{item.summary}</p>}
                  </div>

                  {item.stack.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {item.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-paper/30 bg-paper/10 px-3 py-1 text-xs font-medium text-paper"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  {(item.problem || item.solution || item.result) && (
                    <dl className="grid gap-3 rounded-2xl border border-paper/20 bg-paper/5 p-4 text-sm sm:grid-cols-3">
                      {item.problem && (
                        <div>
                          <dt className="font-display tracking-wider text-blush uppercase">Problem</dt>
                          <dd className="mt-1 leading-relaxed text-paper/85">{item.problem}</dd>
                        </div>
                      )}
                      {item.solution && (
                        <div>
                          <dt className="font-display tracking-wider text-bulb uppercase">Built</dt>
                          <dd className="mt-1 leading-relaxed text-paper/85">{item.solution}</dd>
                        </div>
                      )}
                      {item.result && (
                        <div>
                          <dt className="font-display tracking-wider text-dino uppercase">Result</dt>
                          <dd className="mt-1 leading-relaxed text-paper/85">{item.result}</dd>
                        </div>
                      )}
                    </dl>
                  )}

                  {(item.liveUrl || item.repoUrl) && (
                    <div className="flex flex-wrap gap-3 pt-1">
                      {item.liveUrl && (
                        <a
                          href={item.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="cta"
                          data-cursor-label="LIVE"
                          data-cursor-accent="dino"
                          className="inline-flex h-11 items-center gap-2 rounded-full bg-bulb px-5 font-display text-base tracking-wide text-ink uppercase transition-transform hover:-rotate-2"
                        >
                          Visit live
                          <ArrowUpRightIcon className="size-4" aria-hidden />
                        </a>
                      )}
                      {item.repoUrl && (
                        <a
                          href={item.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="cta"
                          data-cursor-label="CODE"
                          data-cursor-accent="sky"
                          className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-paper px-5 font-display text-base tracking-wide text-paper uppercase transition-colors hover:bg-paper hover:text-ink"
                        >
                          Source
                          <ArrowUpRightIcon className="size-4" aria-hidden />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body,
  );
}

function StickyScrollDeck({
  sectionRef,
  items,
  category,
  onChangeCategory,
  step,
  maxTravel,
  runwayPx,
  whatsappHref,
  onSelectCard,
}: {
  sectionRef: RefObject<HTMLElement | null>;
  items: WorkCardItem[];
  category: ProjectCategory;
  onChangeCategory: (next: ProjectCategory) => void;
  step: number;
  maxTravel: number;
  runwayPx: number;
  whatsappHref: string | null;
  onSelectCard: (index: number) => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const { scrollY, scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 210, damping: 28, mass: 0.55 });
  const deckX = useTransform(smoothProgress, [0, 1], [0, -maxTravel]);

  const scrollVel = useVelocity(scrollY);
  const rawWave = useTransform(scrollVel, (v) => clamp(v * 0.9, -2200, 2200));
  const wave = useSpring(rawWave, { stiffness: 130, damping: 18, mass: 0.55 });

  useMotionValueEvent(smoothProgress, "change", (p) => {
    const next = clamp(Math.round(p * (items.length - 1)), 0, items.length - 1);
    setActiveIndex((prev) => (prev === next ? prev : next));
  });

  const dragSessionRef = useRef({
    active: false,
    captured: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startScrollY: 0,
    sectionTop: 0,
    lastX: 0,
    lastDelta: 0,
  });
  const blockClickRef = useRef(false);

  const jumpTo = useCallback(
    (idx: number) => {
      if (!sectionRef.current) return;
      const clamped = clamp(idx, 0, items.length - 1);
      const sectionTop = sectionRef.current.getBoundingClientRect().top + window.scrollY;
      const targetTop = sectionTop + (clamped / Math.max(1, items.length - 1)) * runwayPx;
      window.scrollTo({ top: targetTop, behavior: "smooth" });
    },
    [items.length, runwayPx, sectionRef],
  );

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !sectionRef.current) return;
    blockClickRef.current = false;
    const sectionTop = sectionRef.current.getBoundingClientRect().top + window.scrollY;
    dragSessionRef.current = {
      active: true,
      captured: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startScrollY: window.scrollY,
      sectionTop,
      lastX: e.clientX,
      lastDelta: 0,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = dragSessionRef.current;
    if (!s.active || e.pointerId !== s.pointerId) return;

    const dx = e.clientX - s.startX;
    const dy = e.clientY - s.startY;
    s.lastDelta = e.clientX - s.lastX;
    s.lastX = e.clientX;

    if (!s.captured) {
      if (Math.hypot(dx, dy) <= 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        // Yield to native vertical scroll on touch/trackpad.
        s.active = false;
        return;
      }
      s.captured = true;
      blockClickRef.current = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture is rejected.
      }
    }

    const nextTop = clamp(s.startScrollY - dx * 0.78, s.sectionTop, s.sectionTop + runwayPx);
    window.scrollTo({ top: nextTop, behavior: "instant" });
  };

  const endStageDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = dragSessionRef.current;
    if (!s.active || e.pointerId !== s.pointerId) return;
    s.active = false;

    if (s.captured) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if already released.
      }
      const momentumTop = clamp(window.scrollY - s.lastDelta * 4.5, s.sectionTop, s.sectionTop + runwayPx);
      window.scrollTo({ top: momentumTop, behavior: "smooth" });
      window.setTimeout(() => {
        blockClickRef.current = false;
      }, 60);
    }
  };

  const handleOpenCard = useCallback(
    (index: number) => {
      if (blockClickRef.current) return;
      onSelectCard(index);
    },
    [onSelectCard],
  );

  const handleHoverStart = useCallback((idx: number) => setHoveredIndex(idx), []);
  const handleHoverEnd = useCallback((idx: number) => {
    setHoveredIndex((prev) => (prev === idx ? null : prev));
  }, []);

  const ctaHref = whatsappHref ?? "#contact";
  const isDs = category === "ds";
  const equalizerBars = isDs ? DS_WAVEFORM_BARS : WAVEFORM_BARS;

  return (
    <div className="sticky top-0 flex h-dvh flex-col justify-between overflow-x-clip pt-16 pb-6 sm:pt-24 sm:pb-10">
      {/* Header */}
      <div className="mx-auto w-full max-w-[90rem] px-5 sm:px-10 lg:px-16 xl:px-24">
        <div className="flex flex-col gap-3 sm:gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3 sm:gap-4">
              <h2
                className={cn(
                  "pr-24 font-display text-[clamp(2.55rem,7.2vw,6.4rem)] leading-[0.88] uppercase transition-colors duration-300 sm:pr-0",
                  isDs ? "text-[#eff4ff]" : "text-paper",
                )}
              >
                Latest{" "}
                <span
                  className={cn(
                    "transition-colors duration-300",
                    isDs ? "text-[#2fd08a]" : "text-bulb",
                  )}
                >
                  works
                </span>
              </h2>
              <KineticBurst scrollYProgress={scrollYProgress} wave={wave} isDs={isDs} />
            </div>
            <p
              className={cn(
                "mt-2.5 max-w-[40ch] text-sm transition-colors duration-300 sm:mt-3 sm:text-base",
                isDs ? "text-[#eff4ff]/80" : "text-paper/80",
              )}
            >
              Scroll, drag, or click any card.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <CategoryToggle category={category} onChange={onChangeCategory} reduce={false} />
            <a
              href={ctaHref}
              target={whatsappHref ? "_blank" : undefined}
              rel={whatsappHref ? "noopener noreferrer" : undefined}
              data-cursor="cta"
              data-cursor-label="SAY HI!"
              data-cursor-accent="dino"
              className={cn(
                "inline-flex h-11 w-fit items-center gap-3 rounded-full border-2 pr-1.5 pl-5 font-display text-base tracking-wide uppercase transition-all hover:-rotate-2 sm:h-12 sm:text-lg",
                isDs
                  ? "border-[#eff4ff] bg-[#eff4ff] text-[#111c33]"
                  : "border-paper bg-paper text-ink",
              )}
            >
              Get in touch
              <span
                className={cn(
                  "grid size-8 place-items-center rounded-full transition-colors duration-300",
                  isDs ? "bg-dino text-paper" : "bg-ink text-paper",
                )}
              >
                <ArrowUpRightIcon className="size-4" aria-hidden />
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* 3D Velocity-Wave Card Stage */}
      <div
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={endStageDrag}
        onPointerCancel={endStageDrag}
        data-cursor="grab"
        data-cursor-label="DRAG DECK"
        data-cursor-accent={isDs ? "dino" : "bulb"}
        className={cn(styles.stage, "relative my-2 min-h-[270px] w-full flex-1 cursor-grab active:cursor-grabbing sm:min-h-[340px]")}
      >
        {items.map((item, idx) => (
          <WaveCard
            key={item.id}
            item={item}
            index={idx}
            step={step}
            deckX={deckX}
            wave={wave}
            activeIndex={activeIndex}
            hoveredIndex={hoveredIndex}
            onHoverStart={handleHoverStart}
            onHoverEnd={handleHoverEnd}
            onOpen={handleOpenCard}
          />
        ))}
      </div>

      {/* Minimal Bottom Controls (No Dots) */}
      <div className="mx-auto flex w-full max-w-[90rem] items-center justify-between gap-4 px-5 sm:px-10 lg:px-16 xl:px-24">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => jumpTo(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Previous work"
            data-cursor="cta"
            data-cursor-label="PREV"
            data-cursor-accent="sky"
            className={cn(
              "grid size-10 place-items-center rounded-full border-2 transition-colors disabled:opacity-35 sm:size-11",
              isDs
                ? "border-[#eff4ff] bg-[#111c33] text-[#eff4ff] hover:bg-[#eff4ff] hover:text-[#111c33]"
                : "border-paper bg-ink text-paper hover:bg-paper hover:text-ink",
            )}
          >
            <ArrowLeftIcon className="size-4 sm:size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => jumpTo(activeIndex + 1)}
            disabled={activeIndex === items.length - 1}
            aria-label="Next work"
            data-cursor="cta"
            data-cursor-label="NEXT"
            data-cursor-accent="dino"
            className={cn(
              "grid size-10 place-items-center rounded-full border-2 transition-transform hover:rotate-6 disabled:opacity-35 sm:size-11",
              isDs ? "border-[#eff4ff] bg-[#eff4ff] text-[#111c33]" : "border-paper bg-paper text-ink",
            )}
          >
            <ArrowRightIcon className="size-4 sm:size-5" aria-hidden />
          </button>
        </div>

        {/* Sleek Scroll Progress Hairline */}
        <div
          className={cn(
            "h-1.5 w-32 overflow-hidden rounded-full sm:w-56",
            isDs ? "bg-[#eff4ff]/15" : "bg-paper/15",
          )}
          aria-hidden
        >
          <motion.div
            style={{ scaleX: smoothProgress }}
            className={cn(
              "h-full w-full origin-left rounded-full transition-colors duration-300",
              isDs ? "bg-[#2fd08a]" : "bg-bulb",
            )}
          />
        </div>

        {/* Data-Brain Velocity Equalizer */}
        <div className="hidden items-end gap-1.5 sm:flex" aria-hidden>
          {equalizerBars.map((bar, i) => (
            <WaveformBar key={i} color={bar.color} factor={bar.factor} scaleCap={bar.scaleCap} wave={wave} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ReducedWorkStrip({
  items,
  category,
  onChangeCategory,
  whatsappHref,
  onSelectCard,
}: {
  items: WorkCardItem[];
  category: ProjectCategory;
  onChangeCategory: (next: ProjectCategory) => void;
  whatsappHref: string | null;
  onSelectCard: (index: number) => void;
}) {
  const ctaHref = whatsappHref ?? "#contact";
  const isDs = category === "ds";

  return (
    <div className="pt-20 pb-20 sm:pt-28 sm:pb-28">
      <div className="mx-auto max-w-[90rem] px-5 sm:px-10 lg:px-16 xl:px-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              className={cn(
                "pr-24 font-display text-[clamp(2.55rem,8.5vw,7.4rem)] leading-[0.88] uppercase sm:pr-0",
                isDs ? "text-[#eff4ff]" : "text-paper",
              )}
            >
              Latest{" "}
              <span className={isDs ? "text-[#2fd08a]" : "text-bulb"}>works</span>
            </h2>
            <p className={cn("mt-4 max-w-[40ch] text-base sm:text-lg", isDs ? "text-[#eff4ff]/80" : "text-paper/80")}>
              Scroll, drag, or click any card.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <CategoryToggle category={category} onChange={onChangeCategory} reduce />
            <a
              href={ctaHref}
              target={whatsappHref ? "_blank" : undefined}
              rel={whatsappHref ? "noopener noreferrer" : undefined}
              className={cn(
                "inline-flex h-12 w-fit items-center gap-3 rounded-full border-2 pr-2 pl-6 font-display text-lg tracking-wide uppercase",
                isDs ? "border-[#eff4ff] bg-[#eff4ff] text-[#111c33]" : "border-paper bg-paper text-ink",
              )}
            >
              Get in touch
              <span className={cn("grid size-8 place-items-center rounded-full", isDs ? "bg-dino text-paper" : "bg-ink text-paper")}>
                <ArrowUpRightIcon className="size-4" aria-hidden />
              </span>
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-[90rem] px-5 sm:px-10 lg:px-16 xl:px-24">
        <div className="flex snap-x snap-mandatory gap-6 overflow-x-auto pt-12 pb-6">
          {items.map((item, idx) => {
            const { isWide, badge } = getCardMeta(idx, item.category);
            const bubbleLabel = badge
              ? !item.isPlaceholder && item.stack[0]
                ? item.stack[0]
                : !item.isPlaceholder && item.year
                  ? String(item.year)
                  : badge.tag
              : "";
            return (
              <div key={item.id} className="relative shrink-0 snap-center">
                {badge && <PopBubble config={badge} label={bubbleLabel} show isHovered={false} />}
                <button
                  type="button"
                  onClick={() => onSelectCard(idx)}
                  aria-label={item.isPlaceholder ? `Work preview frame ${idx + 1}` : (item.title ?? `Project ${idx + 1}`)}
                  className={cn(
                    "group/card block overflow-hidden rounded-[1.35rem] text-left sm:rounded-[1.75rem]",
                    isWide ? "w-[220px] sm:w-[270px]" : "w-[208px] sm:w-[254px]",
                    styles.cardClean,
                  )}
                >
                  <CardSurface item={item} index={idx} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function LatestWork({
  items,
  whatsappHref,
}: {
  items: WorkCardItem[];
  whatsappHref: string | null;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = usePrefersReducedMotion();
  const step = useCardStep();
  const [category, setCategory] = useState<ProjectCategory>("web");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const realByCategory = items.filter((item) => item.category === category);
  const deckItems =
    realByCategory.length > 0 ? realByCategory : category === "ds" ? DS_PLACEHOLDERS : WEB_PLACEHOLDERS;

  const maxTravel = Math.max(1, (deckItems.length - 1) * step);
  const runwayPx = Math.round(maxTravel * 0.78);

  const handleCategoryChange = useCallback(
    (next: ProjectCategory) => {
      if (next === category) return;
      setSelectedIndex(null);
      setCategory(next);
      if (sectionRef.current && !prefersReduced) {
        const rect = sectionRef.current.getBoundingClientRect();
        if (rect.top < 0) {
          window.scrollTo({ top: rect.top + window.scrollY, behavior: "smooth" });
        }
      }
    },
    [category, prefersReduced],
  );

  return (
    <section
      ref={sectionRef}
      id="work"
      data-cursor-theme="dark"
      style={prefersReduced ? undefined : { height: `calc(100dvh + ${runwayPx}px)` }}
      className={cn(styles.section, category === "ds" && styles.sectionDs, "rounded-t-[2.25rem] sm:rounded-t-[3rem]")}
    >
      {prefersReduced ? (
        <ReducedWorkStrip
          items={deckItems}
          category={category}
          onChangeCategory={handleCategoryChange}
          whatsappHref={whatsappHref}
          onSelectCard={setSelectedIndex}
        />
      ) : (
        <StickyScrollDeck
          sectionRef={sectionRef}
          items={deckItems}
          category={category}
          onChangeCategory={handleCategoryChange}
          step={step}
          maxTravel={maxTravel}
          runwayPx={runwayPx}
          whatsappHref={whatsappHref}
          onSelectCard={setSelectedIndex}
        />
      )}

      <WorkModal
        items={deckItems}
        selectedIndex={selectedIndex}
        onClose={() => setSelectedIndex(null)}
        onSelect={setSelectedIndex}
      />
    </section>
  );
}
