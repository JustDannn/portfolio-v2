"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  ExpandIcon,
  XIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ProjectCategory } from "@/lib/cms/constants";
import { cn } from "@/lib/utils";
import styles from "./work-detail.module.scss";

export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface TypeSpecimen {
  role: string;
  family: string;
  note?: string;
}

export interface HighlightMetric {
  value: string;
  label: string;
}

export interface WorkDetailData {
  id: string;
  slug: string;
  category: ProjectCategory;
  isPlaceholder: boolean;
  title: string | null;
  summary: string | null;
  year: number | null;
  role: string | null;
  client: string | null;
  problem: string | null;
  designProcess: string | null;
  solution: string | null;
  result: string | null;
  liveUrl: string | null;
  repoUrl: string | null;
  coverSrc: string | null;
  designGallery: string[];
  gallery: string[];
  highlights: HighlightMetric[];
  colorPalette: ColorSwatch[];
  typography: TypeSpecimen[];
  stack: string[];
}

export interface NextProjectLink {
  slug: string;
  category: ProjectCategory;
  title: string | null;
  isPlaceholder: boolean;
}

const noop = () => () => {};
const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(cb: () => void) {
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}
const getReducedMotionSnapshot = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
const usePrefersReducedMotion = () =>
  useSyncExternalStore(subscribeReducedMotion, getReducedMotionSnapshot, () => false);

const BLANK_SWATCH_TONES = ["#e9e9e5", "#dcdcd7", "#f0f0ec", "#d2d2cc", "#e2e2dd"] as const;

function ImageLightbox({
  images,
  activeIndex,
  onClose,
  onSelect,
}: {
  images: { src: string; alt: string }[];
  activeIndex: number | null;
  onClose: () => void;
  onSelect: (index: number) => void;
}) {
  const mounted = useMounted();
  const reduce = usePrefersReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);

  const current = activeIndex !== null ? images[activeIndex] : null;

  useEffect(() => {
    if (activeIndex === null) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight") {
        onSelect((activeIndex + 1) % images.length);
      } else if (e.key === "ArrowLeft") {
        onSelect((activeIndex - 1 + images.length) % images.length);
      }
    };

    document.addEventListener("keydown", onKey);
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    const background = Array.from(document.body.children).filter(
      (el) => el.id !== "site-work-lightbox-root" && el.id !== "site-cursor-root" && !el.hasAttribute("inert"),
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
  }, [activeIndex, images.length, onClose, onSelect]);

  if (!mounted) return null;

  return createPortal(
    <div id="site-work-lightbox-root">
      <AnimatePresence>
        {current && activeIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={current.alt}
            data-cursor-theme="dark"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.16 }}
            onClick={onClose}
            className="fixed inset-0 z-[70] flex flex-col justify-between bg-[#171615]/95 p-4 text-[#f6f6f4] sm:p-8"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => onSelect((activeIndex - 1 + images.length) % images.length)}
                      aria-label="Previous screenshot"
                      data-cursor="cta"
                      data-cursor-label="PREV"
                      data-cursor-accent="sky"
                      className="grid size-10 place-items-center bg-[#24201e] text-[#f6f6f4] transition-colors hover:bg-[#f6f6f4] hover:text-[#171615]"
                    >
                      <ArrowLeftIcon className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelect((activeIndex + 1) % images.length)}
                      aria-label="Next screenshot"
                      data-cursor="cta"
                      data-cursor-label="NEXT"
                      data-cursor-accent="dino"
                      className="grid size-10 place-items-center bg-[#24201e] text-[#f6f6f4] transition-colors hover:bg-[#f6f6f4] hover:text-[#171615]"
                    >
                      <ArrowRightIcon className="size-4" aria-hidden />
                    </button>
                  </>
                )}
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                data-cursor="cta"
                data-cursor-label="CLOSE"
                data-cursor-accent="blush"
                className="flex h-10 items-center gap-2 bg-[#f6f6f4] px-4 text-sm font-medium text-[#171615]"
              >
                Close
                <XIcon className="size-4" aria-hidden />
              </button>
            </div>

            <div className="relative mx-auto my-4 h-[72dvh] w-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
              <Image src={current.src} alt={current.alt} fill sizes="100vw" className="object-contain" />
            </div>

            <p className="text-center text-xs text-[#f6f6f4]/70">{current.alt}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body,
  );
}

function ColorSwatchTile({ swatch }: { swatch: ColorSwatch }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(swatch.hex);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard unavailable.
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      data-cursor="cta"
      data-cursor-label={copied ? "COPIED" : "COPY HEX"}
      data-cursor-accent="bulb"
      className={cn(styles.swatchTile, "group flex flex-col bg-white text-left")}
    >
      <div className="relative h-32 w-full" style={{ backgroundColor: swatch.hex }}>
        <span className="absolute top-2.5 right-2.5 grid size-7 place-items-center bg-[#171615]/80 text-[#f6f6f4] opacity-0 transition-opacity group-hover:opacity-100">
          {copied ? <CheckIcon className="size-3.5 text-dino" aria-hidden /> : <CopyIcon className="size-3.5" aria-hidden />}
        </span>
      </div>
      <div className="flex flex-col gap-0.5 p-3.5">
        <span className="truncate text-sm font-medium text-[#171615]">{swatch.name}</span>
        <span className="font-mono text-xs text-[#171615]/60 uppercase">{copied ? "Copied" : swatch.hex}</span>
      </div>
    </button>
  );
}

export function WorkDetail({
  project,
  nextProject,
  whatsappHref,
}: {
  project: WorkDetailData;
  nextProject: NextProjectLink | null;
  whatsappHref: string | null;
}) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const allLightboxImages: { src: string; alt: string }[] = [];
  if (project.coverSrc) {
    allLightboxImages.push({ src: project.coverSrc, alt: project.title ?? "Cover preview" });
  }
  const designStartIdx = allLightboxImages.length;
  project.designGallery.forEach((src, i) => {
    allLightboxImages.push({ src, alt: `${project.title ?? "Project"} UI/UX frame ${i + 1}` });
  });
  const liveStartIdx = allLightboxImages.length;
  project.gallery.forEach((src, i) => {
    allLightboxImages.push({ src, alt: `${project.title ?? "Project"} screenshot ${i + 1}` });
  });

  const openLightbox = useCallback((idx: number) => setLightboxIndex(idx), []);
  const categoryLabel = project.category === "ds" ? "Data Science" : "Web";
  const hasProcess = Boolean(project.problem || project.designProcess || project.solution || project.result);
  const showColorPalette = project.isPlaceholder || project.colorPalette.length > 0;
  const showTypography = project.isPlaceholder || project.typography.length > 0;
  const showDesignGallery = project.isPlaceholder || project.designGallery.length > 0;
  const showLiveGallery = project.isPlaceholder || project.gallery.length > 0;

  return (
    <article className={cn(styles.page, "pt-24 pb-20 sm:pt-28 sm:pb-24")}>
      <div className="mx-auto max-w-[88rem] px-5 sm:px-10 lg:px-14">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
          <Link
            href="/#work"
            data-cursor="cta"
            data-cursor-label="BACK"
            data-cursor-accent="sky"
            className="inline-flex items-center gap-2 bg-white px-4 py-2 text-sm font-medium text-[#171615] transition-colors hover:bg-[#171615] hover:text-[#f6f6f4]"
          >
            <ArrowLeftIcon className="size-4" aria-hidden />
            Back to works
          </Link>

          <span className="text-sm font-medium text-[#171615]/60">{categoryLabel}</span>
        </div>

        {/* Header + Spec Grid */}
        <header className="pt-4 pb-12 sm:pt-6 sm:pb-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              {project.isPlaceholder ? (
                <div className="space-y-4">
                  <div className="h-12 w-3/4 max-w-xl bg-[#e9e9e5] sm:h-16" aria-label="Project title frame" />
                  <div className="h-5 w-2/3 max-w-lg bg-[#e9e9e5]/85" />
                  <div className="h-5 w-1/2 max-w-md bg-[#e9e9e5]/70" />
                </div>
              ) : (
                <div>
                  <h1 className="text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.06] font-semibold text-[#171615]">
                    {project.title}
                  </h1>
                  {project.summary && (
                    <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-[#171615]/70 sm:text-lg">
                      {project.summary}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-4 lg:col-span-5">
              <dl className="grid grid-cols-2 gap-px bg-[#171615]/10">
                <div className="bg-white p-3.5">
                  <dt className="text-xs text-[#171615]/55">Category</dt>
                  <dd className="mt-1 text-sm font-medium text-[#171615]">{categoryLabel}</dd>
                </div>
                <div className="bg-white p-3.5">
                  <dt className="text-xs text-[#171615]/55">Year</dt>
                  <dd className="mt-1 text-sm font-medium text-[#171615] tabular-nums">{project.year ?? "—"}</dd>
                </div>
                <div className="bg-white p-3.5">
                  <dt className="text-xs text-[#171615]/55">Role</dt>
                  <dd className="mt-1 text-sm font-medium text-[#171615]">{project.role ?? "—"}</dd>
                </div>
                <div className="bg-white p-3.5">
                  <dt className="text-xs text-[#171615]/55">Client</dt>
                  <dd className="mt-1 text-sm font-medium text-[#171615]">{project.client ?? "—"}</dd>
                </div>
              </dl>

              {!project.isPlaceholder && (project.liveUrl || project.repoUrl) && (
                <div className="flex flex-wrap gap-2.5">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="cta"
                      data-cursor-label="VISIT"
                      data-cursor-accent="dino"
                      className="inline-flex h-10 items-center gap-2 bg-[#171615] px-5 text-sm font-medium text-[#f6f6f4] transition-opacity hover:opacity-85"
                    >
                      Live site
                      <ArrowUpRightIcon className="size-4" aria-hidden />
                    </a>
                  )}
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="cta"
                      data-cursor-label="SOURCE"
                      data-cursor-accent="violet"
                      className="inline-flex h-10 items-center gap-2 bg-white px-5 text-sm font-medium text-[#171615] transition-colors hover:bg-[#171615] hover:text-[#f6f6f4]"
                    >
                      Repository
                      <ArrowUpRightIcon className="size-4" aria-hidden />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Hero Cover */}
          <div className="mt-10">
            {project.coverSrc ? (
              <button
                type="button"
                onClick={() => openLightbox(0)}
                data-cursor="cta"
                data-cursor-label="ZOOM"
                data-cursor-accent="bulb"
                className={cn(
                  styles.mediaFrame,
                  "group relative block aspect-[16/9] w-full overflow-hidden bg-[#eaeae6] text-left",
                )}
              >
                <Image
                  src={project.coverSrc}
                  alt={project.title ?? "Project cover"}
                  fill
                  preload
                  sizes="(min-width: 1280px) 1280px, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.015]"
                />
                <span className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 bg-white/95 px-3 py-1.5 text-xs font-medium text-[#171615]">
                  <ExpandIcon className="size-3.5" aria-hidden />
                  Expand
                </span>
              </button>
            ) : (
              <div className="aspect-[16/9] w-full bg-[#eaeae6]" />
            )}

            {/* Key Numbers */}
            {project.highlights.length > 0 && (
              <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {project.highlights.map((metric, idx) => (
                  <div key={`${metric.label}-${idx}`} className="bg-white p-5">
                    <dt className="text-xs text-[#171615]/55">{metric.label}</dt>
                    <dd className="mt-1 text-2xl font-semibold text-[#171615] tabular-nums sm:text-3xl">
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </header>

        {/* Overview & Planning */}
        {(project.isPlaceholder || hasProcess || project.stack.length > 0) && (
          <section
            aria-labelledby="process-heading"
            className="grid gap-8 border-t border-[#171615]/10 py-14 sm:py-16 lg:grid-cols-12"
          >
            <div className="min-w-0 lg:col-span-3">
              <h2 id="process-heading" className="text-xl font-medium text-[#171615]">
                Overview &amp; Planning
              </h2>
              {project.stack.length > 0 && (
                <p className="mt-3 text-sm leading-relaxed text-[#171615]/60">{project.stack.join(" · ")}</p>
              )}
            </div>

            <div className="min-w-0 lg:col-span-9">
              {project.isPlaceholder ? (
                <div className="grid gap-4 md:grid-cols-3">
                  {[0, 1, 2].map((slot) => (
                    <div key={slot} className="bg-white p-6">
                      <div className="h-4 w-24 bg-[#e9e9e5]" />
                      <div className="mt-4 space-y-2">
                        <div className="h-3.5 w-full bg-[#e9e9e5]/85" />
                        <div className="h-3.5 w-5/6 bg-[#e9e9e5]/85" />
                        <div className="h-3.5 w-2/3 bg-[#e9e9e5]/85" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-3">
                  {project.problem && (
                    <div className="bg-white p-6">
                      <h3 className="text-sm font-medium text-[#171615]">Problem</h3>
                      <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-[#171615]/75">
                        {project.problem}
                      </p>
                    </div>
                  )}
                  {project.designProcess && (
                    <div className="bg-white p-6">
                      <h3 className="text-sm font-medium text-[#171615]">Planning &amp; design</h3>
                      <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-[#171615]/75">
                        {project.designProcess}
                      </p>
                    </div>
                  )}
                  {(project.solution || project.result) && (
                    <div className="bg-white p-6">
                      <h3 className="text-sm font-medium text-[#171615]">Built &amp; result</h3>
                      {project.solution && (
                        <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-[#171615]/75">
                          {project.solution}
                        </p>
                      )}
                      {project.result && (
                        <p className="mt-3 pt-3 text-sm leading-relaxed font-medium whitespace-pre-line text-[#171615]">
                          {project.result}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Color Palette */}
        {showColorPalette && (
          <section
            aria-labelledby="identity-heading"
            className="grid gap-8 border-t border-[#171615]/10 py-14 sm:py-16 lg:grid-cols-12"
          >
            <div className="min-w-0 lg:col-span-3">
              <h2 id="identity-heading" className="text-xl font-medium text-[#171615]">
                Color Palette
              </h2>
            </div>

            <div className="min-w-0 lg:col-span-9">
              {project.isPlaceholder ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                  {BLANK_SWATCH_TONES.map((tone) => (
                    <div key={tone} className="bg-white">
                      <div className="h-32 w-full" style={{ backgroundColor: tone }} />
                      <div className="space-y-1.5 p-3.5">
                        <div className="h-3.5 w-16 bg-[#e9e9e5]" />
                        <div className="h-3 w-12 bg-[#e9e9e5]/75" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                  {project.colorPalette.map((swatch, idx) => (
                    <ColorSwatchTile key={`${swatch.hex}-${idx}`} swatch={swatch} />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Typography */}
        {showTypography && (
          <section
            aria-labelledby="typography-heading"
            className="grid gap-8 border-t border-[#171615]/10 py-14 sm:py-16 lg:grid-cols-12"
          >
            <div className="min-w-0 lg:col-span-3">
              <h2 id="typography-heading" className="text-xl font-medium text-[#171615]">
                Typography
              </h2>
            </div>

            <div className="min-w-0 lg:col-span-9">
              {project.isPlaceholder ? (
                <div className="space-y-4">
                  {[0, 1].map((slot) => (
                    <div key={slot} className="flex items-stretch bg-white">
                      <div className="flex w-20 shrink-0 items-center justify-center bg-[#efefeb] p-4 sm:w-36 sm:p-6">
                        <div className="size-10 bg-[#e2e2dd]" />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 p-4 sm:p-6">
                        <div className="h-3 w-20 bg-[#e9e9e5]" />
                        <div className="h-5 w-full max-w-44 bg-[#e9e9e5]" />
                        <div className="h-3.5 w-full max-w-64 bg-[#e9e9e5]/75" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {project.typography.map((spec, idx) => (
                    <div key={`${spec.family}-${idx}`} className="flex flex-col bg-white sm:flex-row sm:items-stretch">
                      <div className="flex items-center justify-center bg-[#efefeb] px-6 py-5 sm:w-36 sm:shrink-0">
                        <span className="text-4xl font-semibold text-[#171615]" aria-hidden>
                          Aa
                        </span>
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-5 sm:p-6">
                        <span className="text-xs text-[#171615]/55">{spec.role}</span>
                        <p className="text-xl font-medium text-[#171615]">{spec.family}</p>
                        {spec.note && <p className="text-sm text-[#171615]/65">{spec.note}</p>}
                        <p className="mt-2 text-xs tracking-[0.1em] break-all text-[#171615]/45">
                          ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* UI/UX Design */}
        {showDesignGallery && (
          <section
            aria-labelledby="uiux-heading"
            className="grid gap-8 border-t border-[#171615]/10 py-14 sm:py-16 lg:grid-cols-12"
          >
            <div className="min-w-0 lg:col-span-3">
              <h2 id="uiux-heading" className="text-xl font-medium text-[#171615]">
                UI/UX Design
              </h2>
            </div>

            <div className="min-w-0 lg:col-span-9">
              {project.isPlaceholder ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="aspect-[16/9] bg-[#eaeae6] sm:col-span-2" />
                  <div className="aspect-[4/3] bg-[#eaeae6]" />
                  <div className="aspect-[4/3] bg-[#eaeae6]" />
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {project.designGallery.map((src, idx) => (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => openLightbox(designStartIdx + idx)}
                      data-cursor="cta"
                      data-cursor-label="ZOOM"
                      data-cursor-accent="violet"
                      className={cn(
                        styles.mediaFrame,
                        "group relative block w-full overflow-hidden bg-[#eaeae6] text-left",
                        idx === 0 && project.designGallery.length % 2 === 1
                          ? "aspect-[16/9] sm:col-span-2"
                          : "aspect-[4/3]",
                      )}
                    >
                      <Image
                        src={src}
                        alt={`${project.title ?? "Project"} UI/UX frame ${idx + 1}`}
                        fill
                        sizes="(min-width: 1024px) 50vw, 100vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.015]"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Live Product / Output */}
        {showLiveGallery && (
          <section
            aria-labelledby="live-screens-heading"
            className="grid gap-8 border-t border-[#171615]/10 py-14 sm:py-16 lg:grid-cols-12"
          >
            <div className="min-w-0 lg:col-span-3">
              <h2 id="live-screens-heading" className="text-xl font-medium text-[#171615]">
                {project.category === "ds" ? "Output & Results" : "Live Product"}
              </h2>
            </div>

            <div className="min-w-0 lg:col-span-9">
              {project.isPlaceholder ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="aspect-[16/9] bg-[#eaeae6] sm:col-span-2" />
                  <div className="aspect-[16/10] bg-[#eaeae6]" />
                  <div className="aspect-[16/10] bg-[#eaeae6]" />
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {project.gallery.map((src, idx) => (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => openLightbox(liveStartIdx + idx)}
                      data-cursor="cta"
                      data-cursor-label="ZOOM"
                      data-cursor-accent="dino"
                      className={cn(
                        styles.mediaFrame,
                        "group relative block w-full overflow-hidden bg-[#eaeae6] text-left",
                        idx === 0 && project.gallery.length % 2 === 1
                          ? "aspect-[16/9] sm:col-span-2"
                          : "aspect-[16/10]",
                      )}
                    >
                      <Image
                        src={src}
                        alt={`${project.title ?? "Project"} live screen ${idx + 1}`}
                        fill
                        sizes="(min-width: 1024px) 50vw, 100vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.015]"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Footer Navigation */}
        <footer className="mt-4 flex flex-col items-start justify-between gap-6 border-t border-[#171615]/10 pt-10 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/#work"
              data-cursor="cta"
              data-cursor-label="ALL WORK"
              data-cursor-accent="sky"
              className="inline-flex h-11 items-center gap-2 bg-white px-5 text-sm font-medium text-[#171615] transition-colors hover:bg-[#171615] hover:text-[#f6f6f4]"
            >
              <ArrowLeftIcon className="size-4" aria-hidden />
              All works
            </Link>
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="cta"
                data-cursor-label="SAY HI!"
                data-cursor-accent="dino"
                className="inline-flex h-11 items-center gap-2 bg-[#171615] px-5 text-sm font-medium text-[#f6f6f4] transition-opacity hover:opacity-85"
              >
                Discuss on WhatsApp
                <ArrowUpRightIcon className="size-4" aria-hidden />
              </a>
            )}
          </div>

          {nextProject && (
            <Link
              href={`/work/${nextProject.slug}`}
              data-cursor="cta"
              data-cursor-label="NEXT CASE"
              data-cursor-accent="bulb"
              className="group flex items-center gap-5 bg-white px-5 py-3.5 transition-colors hover:bg-[#171615] hover:text-[#f6f6f4]"
            >
              <div>
                <span className="block text-xs opacity-60">
                  Next {nextProject.category === "ds" ? "Data Science" : "Web"}
                </span>
                <span className="mt-0.5 block text-sm font-medium">
                  {nextProject.isPlaceholder ? "Next case" : nextProject.title}
                </span>
              </div>
              <ArrowRightIcon
                className="size-4 transition-transform group-hover:translate-x-1"
                aria-hidden
              />
            </Link>
          )}
        </footer>
      </div>

      <ImageLightbox
        images={allLightboxImages}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelect={setLightboxIndex}
      />
    </article>
  );
}
