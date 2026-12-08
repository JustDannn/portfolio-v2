"use client";

import { useRef, useSyncExternalStore } from "react";
import { ArrowUpRightIcon, BrainCircuitIcon, FileTextIcon, MapPinIcon, UsersIcon, ZapIcon } from "lucide-react";
import { motion, useInView } from "motion/react";
import { cn } from "@/lib/utils";
import styles from "./about.module.scss";

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  organizationUrl: string | null;
  location: string | null;
  employmentType: string | null;
  startDate: string;
  endDate: string | null;
  description: string;
}

const DEFAULT_BIO =
  "I'm a web developer at Telkom University Surabaya with a data science brain. Most of my work starts with a real bottleneck — manual spreadsheet tracking, live event queues, or repetitive reporting — and turns it into a fast, reliable web product people actually enjoy opening.\n\nWhen a product needs machine learning, computer vision, or structured data pipelines, I design those workflows into the app from day one so everything feels cohesive instead of bolted on later.";

const DEFAULT_EXPERIENCES: ExperienceItem[] = [
  {
    id: "exp-freelance",
    role: "Freelance Web & Data Developer",
    organization: "Independent Studio",
    organizationUrl: null,
    location: "Surabaya, Indonesia",
    employmentType: "Freelance",
    startDate: "2024-06-01",
    endDate: null,
    description:
      "Building fast custom websites, live event voting and photobooth apps, internal ops dashboards, and applied ML pipelines for student organizations and growing teams.",
  },
  {
    id: "exp-ssc",
    role: "Student Service Center Systems",
    organization: "Telkom University Surabaya",
    organizationUrl: null,
    location: "Surabaya, Indonesia",
    employmentType: "Part-time",
    startDate: "2024-09-01",
    endDate: null,
    description:
      "Maintained and shipped service-desk tooling with Laravel and Inertia Vue, tightening role permissions and streamlining logistics unit workflows for daily campus operations.",
  },
  {
    id: "exp-himasdata",
    role: "Product & Tech Lead",
    organization: "HIMASDATA & Campus Events",
    organizationUrl: null,
    location: "Surabaya, Indonesia",
    employmentType: "Organization",
    startDate: "2024-02-01",
    endDate: "2025-12-01",
    description:
      "Shipped production event systems used live by hundreds of attendees — including a 52-tenant QR voting web app for The Market Day and a QRIS event photobooth platform.",
  },
];

const STUDIO_NOTES = [
  {
    title: "Ship fast, stay solid",
    body: "Clean architecture, mobile-first speed, and zero fragile glue code under real traffic.",
    bg: "#f2e5bd",
    iconBg: "bg-bulb text-ink",
    accent: "bulb" as const,
    tilt: -2,
    Icon: ZapIcon,
  },
  {
    title: "Data built in from day one",
    body: "When a product needs ML, computer vision, or analytics, it works with the app, not around it.",
    bg: "#c9d4f2",
    iconBg: "bg-cobalt text-paper",
    accent: "sky" as const,
    tilt: 1.6,
    Icon: BrainCircuitIcon,
  },
  {
    title: "Tested on real teams & events",
    body: "From live campus QR voting and event photobooths to internal ops dashboards.",
    bg: "#cde0d4",
    iconBg: "bg-dino text-paper",
    accent: "dino" as const,
    tilt: -1.2,
    Icon: UsersIcon,
  },
];

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(cb: () => void) {
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}
const getReducedMotionSnapshot = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
const usePrefersReducedMotion = () =>
  useSyncExternalStore(subscribeReducedMotion, getReducedMotionSnapshot, () => false);

const MONTH_FORMAT = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

function formatMonthYear(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return MONTH_FORMAT.format(parsed);
}

function formatDateRange(startDate: string, endDate: string | null): string {
  const start = formatMonthYear(startDate);
  const end = endDate ? formatMonthYear(endDate) : "Present";
  return `${start} — ${end}`;
}

export function AboutSection({
  name,
  bio,
  location,
  availability,
  resumeUrl,
  experiences,
}: {
  name: string;
  bio: string | null;
  location: string | null;
  availability: string | null;
  resumeUrl: string | null;
  experiences: ExperienceItem[];
}) {
  const reduce = usePrefersReducedMotion();
  const expRef = useRef<HTMLDivElement>(null);
  const expInView = useInView(expRef, { once: true, amount: 0.12 });

  const paragraphs = (bio?.trim() || DEFAULT_BIO)
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const expList = experiences.length > 0 ? experiences : DEFAULT_EXPERIENCES;
  const resolvedLocation = location?.trim() || "Surabaya, Indonesia";
  const resolvedAvailability = availability?.trim() || "Open for freelance projects";

  return (
    <section id="about" className={cn(styles.section, "py-20 sm:py-28")}>
      <div className="mx-auto max-w-[90rem] px-5 sm:px-10 lg:px-16 xl:px-24">
        {/* Editorial Intro + Studio Cardstock Notes */}
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <h2 className="font-display text-[clamp(2.6rem,8vw,6.8rem)] leading-[0.88] text-ink uppercase">
              About <span className="text-cobalt">me</span>
            </h2>

            <span className="sr-only">{name}</span>

            <div className="mt-7 space-y-5">
              {paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={cn(
                    "max-w-[54ch] text-pretty leading-relaxed",
                    idx === 0 ? "text-lg text-ink sm:text-xl" : "text-base text-ink-soft sm:text-lg",
                  )}
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-ink-soft sm:text-base">
              <span className="inline-flex items-center gap-2 text-ink">
                <MapPinIcon className="size-4 shrink-0 text-cobalt" aria-hidden />
                {resolvedLocation}
              </span>

              <span className="inline-flex items-center gap-2">
                <span className="size-2.5 shrink-0 rounded-full bg-dino" aria-hidden />
                {resolvedAvailability}
              </span>

              {resumeUrl && (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="cta"
                  data-cursor-label="RESUME"
                  data-cursor-accent="violet"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 font-display text-sm tracking-wide text-paper uppercase transition-colors hover:bg-cobalt"
                >
                  <FileTextIcon className="size-4" aria-hidden />
                  Download resume
                  <ArrowUpRightIcon className="size-4" aria-hidden />
                </a>
              )}
            </div>
          </div>

          {/* 3 Tilted Flat Cardstock Notes */}
          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1 lg:gap-5">
            {STUDIO_NOTES.map((note) => {
              const Icon = note.Icon;
              return (
                <motion.div
                  key={note.title}
                  data-about-note
                  data-cursor="card"
                  data-cursor-label={note.title.split(" ")[0] ?? "NOTE"}
                  data-cursor-accent={note.accent}
                  initial={false}
                  animate={{ rotate: reduce ? 0 : note.tilt }}
                  whileHover={reduce ? undefined : { rotate: 0, y: -6, scale: 1.02 }}
                  whileTap={reduce ? undefined : { scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 360, damping: 24 }}
                  style={{ backgroundColor: note.bg }}
                  className={cn(styles.noteShadow, "rounded-[1.35rem] p-5 text-ink sm:p-6")}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={cn("grid size-10 shrink-0 place-items-center rounded-full", note.iconBg)}
                      aria-hidden
                    >
                      <Icon className="size-5" />
                    </span>

                    <div className="min-w-0">
                      <h3 className="font-display text-xl leading-tight text-ink uppercase sm:text-2xl">
                        {note.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{note.body}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Experience List */}
        <div ref={expRef} className="mt-20 sm:mt-24">
          <h3 className="font-display text-3xl text-ink uppercase sm:text-5xl">
            Experience
          </h3>

          <div className="mt-8 space-y-2">
            {expList.map((exp, idx) => {
              const isCurrent = exp.endDate === null;
              return (
                <motion.article
                  key={exp.id}
                  data-exp-row
                  data-cursor="card"
                  data-cursor-label={isCurrent ? "CURRENT" : "EXPERIENCE"}
                  data-cursor-accent={isCurrent ? "dino" : "violet"}
                  initial={reduce ? false : { opacity: 0, y: 20 }}
                  animate={expInView || reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{
                    duration: reduce ? 0 : 0.36,
                    ease: [0.22, 1, 0.36, 1],
                    delay: reduce ? 0 : idx * 0.08,
                  }}
                  className={cn(
                    styles.expRow,
                    "grid gap-4 rounded-2xl px-4 py-6 hover:bg-[#eae8e1] sm:px-6 sm:py-7 lg:grid-cols-12 lg:items-start lg:gap-8",
                  )}
                >
                  <div className="space-y-1 lg:col-span-3">
                    <div className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                      {isCurrent && <span className="size-2 shrink-0 rounded-full bg-dino" aria-hidden />}
                      <span>{formatDateRange(exp.startDate, exp.endDate)}</span>
                    </div>

                    {(exp.employmentType || exp.location) && (
                      <p className="text-xs text-ink-soft sm:text-sm">
                        {[exp.employmentType, exp.location].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </div>

                  <div className="lg:col-span-4">
                    <h4 className="font-display text-2xl leading-tight text-ink uppercase sm:text-3xl">
                      {exp.role}
                    </h4>

                    {exp.organizationUrl ? (
                      <a
                        href={exp.organizationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="cta"
                        data-cursor-label="VISIT"
                        data-cursor-accent="sky"
                        className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-cobalt transition-colors hover:text-ink sm:text-base"
                      >
                        {exp.organization}
                        <ArrowUpRightIcon className="size-4" aria-hidden />
                      </a>
                    ) : (
                      <p className="mt-1 text-sm font-medium text-ink-soft sm:text-base">{exp.organization}</p>
                    )}
                  </div>

                  <div className="lg:col-span-5">
                    <p className="text-sm leading-relaxed text-ink-soft sm:text-base">{exp.description}</p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
