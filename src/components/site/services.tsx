"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowUpRightIcon,
  BarChart3Icon,
  BrainCircuitIcon,
  CheckIcon,
  Code2Icon,
  ComponentIcon,
  CpuIcon,
  DatabaseIcon,
  FolderOpenIcon,
  GlobeIcon,
  LayersIcon,
  LayoutDashboardIcon,
  LightbulbIcon,
  MessageCircleIcon,
  NetworkIcon,
  PaletteIcon,
  PenToolIcon,
  PlusIcon,
  RocketIcon,
  ScanEyeIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  TerminalIcon,
  WandSparklesIcon,
  WorkflowIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { cn } from "@/lib/utils";
import styles from "./services.module.scss";

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  priceFrom: number | null;
  priceNote: string | null;
  features: string[];
}

export interface StackPillItem {
  id: string;
  name: string;
  category: string;
  url: string | null;
  iconPath?: string | null;
  iconHex?: string | null;
}

const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: "svc-web",
    title: "Websites & Web Apps",
    description: "Fast, reliable websites, event tools, and custom web apps engineered for real traffic.",
    priceFrom: null,
    priceNote: "Scoped to features",
    features: [
      "Custom Next.js & React build",
      "Editable CMS for your content",
      "Mobile-first & fast load",
      "SEO & production launch",
    ],
  },
  {
    id: "svc-tools",
    title: "Dashboards & Team Systems",
    description: "Replace scattered spreadsheets with one internal dashboard or operations portal.",
    priceFrom: null,
    priceNote: "Scoped to workflows",
    features: [
      "Role-based admin views",
      "Live charts, filters & CSV export",
      "Relational database & auth",
      "Automated status updates",
    ],
  },
  {
    id: "svc-data",
    title: "AI, ML & Data Pipelines",
    description: "Computer vision, predictive models, and data workflows built right into your app.",
    priceFrom: null,
    priceNote: "Scoped to data scope",
    features: [
      "Custom ML / vision integration",
      "Automated ETL pipelines",
      "LLM & structured endpoints",
      "Model benchmarks & evals",
    ],
  },
  {
    id: "svc-ui",
    title: "Interactive Design Systems",
    description: "Clean visual systems, Figma prototypes, and purposeful motion tailored to your brand.",
    priceFrom: null,
    priceNote: "Design + handoff",
    features: [
      "Figma component library",
      "Interactive Motion prototypes",
      "Responsive layout specs",
      "Production code handoff",
    ],
  },
];

const DEFAULT_STACK: StackPillItem[] = [
  { id: "st-next", name: "Next.js", category: "framework", url: null },
  { id: "st-react", name: "React", category: "framework", url: null },
  { id: "st-ts", name: "TypeScript", category: "language", url: null },
  { id: "st-laravel", name: "Laravel", category: "framework", url: null },
  { id: "st-tailwind", name: "Tailwind CSS", category: "design", url: null },
  { id: "st-supabase", name: "Supabase / SQL", category: "database", url: null },
  { id: "st-python", name: "Python", category: "data", url: null },
  { id: "st-torch", name: "PyTorch & YOLO", category: "data", url: null },
  { id: "st-pandas", name: "Pandas & SciPy", category: "data", url: null },
  { id: "st-figma", name: "Figma", category: "design", url: null },
  { id: "st-motion", name: "Motion", category: "design", url: null },
  { id: "st-gsap", name: "GSAP", category: "tool", url: null },
];

type FolderTheme = {
  bg: string;
  dotClass: string;
  checkClass: string;
  cursorAccent: "bulb" | "violet" | "dino" | "sky";
};

const FOLDER_THEMES: FolderTheme[] = [
  {
    bg: "#f2e5bd",
    dotClass: "bg-bulb",
    checkClass: "bg-bulb text-ink",
    cursorAccent: "bulb",
  },
  {
    bg: "#c9d4f2",
    dotClass: "bg-cobalt",
    checkClass: "bg-cobalt text-paper",
    cursorAccent: "violet",
  },
  {
    bg: "#cde0d4",
    dotClass: "bg-dino",
    checkClass: "bg-dino text-paper",
    cursorAccent: "dino",
  },
  {
    bg: "#f4f2ec",
    dotClass: "bg-violet",
    checkClass: "bg-violet text-paper",
    cursorAccent: "sky",
  },
];

const TAB_LABELS_BY_ID: Record<string, string> = {
  "svc-web": "Websites & Apps",
  "svc-tools": "Dashboards",
  "svc-data": "AI & Data",
  "svc-ui": "Design Systems",
};

type ParticleSpec = {
  Icon: LucideIcon;
  x: number;
  y: number;
  fromRotate: number;
  toRotate: number;
  delay: number;
  chipClass: string;
  sizeClass: string;
  iconClass: string;
  bobOffset: number;
};

const PARTICLE_PRESETS: Record<"web" | "tools" | "data" | "ui", ParticleSpec[]> = {
  web: [
    {
      Icon: GlobeIcon,
      x: -66,
      y: -50,
      fromRotate: -24,
      toRotate: -12,
      delay: 0,
      chipClass: "rounded-full bg-bulb text-ink shadow-[0_10px_20px_-8px_rgba(36,32,30,0.32)]",
      sizeClass: "size-11",
      iconClass: "size-5",
      bobOffset: -4,
    },
    {
      Icon: Code2Icon,
      x: -18,
      y: -74,
      fromRotate: 18,
      toRotate: 6,
      delay: 0.035,
      chipClass: "rounded-full bg-ink text-paper shadow-[0_10px_20px_-8px_rgba(36,32,30,0.38)]",
      sizeClass: "size-12",
      iconClass: "size-5",
      bobOffset: -5,
    },
    {
      Icon: RocketIcon,
      x: 34,
      y: -60,
      fromRotate: -18,
      toRotate: 12,
      delay: 0.07,
      chipClass: "rounded-full bg-sky text-paper shadow-[0_10px_20px_-8px_rgba(36,32,30,0.32)]",
      sizeClass: "size-10",
      iconClass: "size-4",
      bobOffset: -3,
    },
    {
      Icon: TerminalIcon,
      x: 78,
      y: -40,
      fromRotate: 22,
      toRotate: -8,
      delay: 0.105,
      chipClass: "rounded-full bg-violet text-paper shadow-[0_10px_20px_-8px_rgba(36,32,30,0.32)]",
      sizeClass: "size-10",
      iconClass: "size-4",
      bobOffset: -4,
    },
    {
      Icon: SparklesIcon,
      x: -44,
      y: -86,
      fromRotate: -30,
      toRotate: 14,
      delay: 0.14,
      chipClass: "text-bulb",
      sizeClass: "size-6",
      iconClass: "size-5",
      bobOffset: -3,
    },
  ],
  tools: [
    {
      Icon: LayoutDashboardIcon,
      x: -66,
      y: -48,
      fromRotate: -22,
      toRotate: -10,
      delay: 0,
      chipClass: "rounded-full bg-cobalt text-paper shadow-[0_10px_20px_-8px_rgba(36,32,30,0.32)]",
      sizeClass: "size-11",
      iconClass: "size-5",
      bobOffset: -4,
    },
    {
      Icon: BarChart3Icon,
      x: -16,
      y: -74,
      fromRotate: 16,
      toRotate: 7,
      delay: 0.035,
      chipClass: "rounded-full bg-bulb text-ink shadow-[0_10px_20px_-8px_rgba(36,32,30,0.32)]",
      sizeClass: "size-12",
      iconClass: "size-5",
      bobOffset: -5,
    },
    {
      Icon: DatabaseIcon,
      x: 34,
      y: -60,
      fromRotate: -16,
      toRotate: 11,
      delay: 0.07,
      chipClass: "rounded-full bg-ink text-paper shadow-[0_10px_20px_-8px_rgba(36,32,30,0.38)]",
      sizeClass: "size-10",
      iconClass: "size-4",
      bobOffset: -3,
    },
    {
      Icon: WorkflowIcon,
      x: 78,
      y: -40,
      fromRotate: 20,
      toRotate: -9,
      delay: 0.105,
      chipClass: "rounded-full bg-dino text-paper shadow-[0_10px_20px_-8px_rgba(36,32,30,0.32)]",
      sizeClass: "size-10",
      iconClass: "size-4",
      bobOffset: -4,
    },
    {
      Icon: SlidersHorizontalIcon,
      x: 56,
      y: -86,
      fromRotate: -28,
      toRotate: 12,
      delay: 0.14,
      chipClass: "text-cobalt",
      sizeClass: "size-6",
      iconClass: "size-5",
      bobOffset: -3,
    },
  ],
  data: [
    {
      Icon: BrainCircuitIcon,
      x: -66,
      y: -50,
      fromRotate: -24,
      toRotate: -11,
      delay: 0,
      chipClass: "rounded-full bg-dino text-paper shadow-[0_10px_20px_-8px_rgba(36,32,30,0.32)]",
      sizeClass: "size-12",
      iconClass: "size-5",
      bobOffset: -5,
    },
    {
      Icon: LightbulbIcon,
      x: -14,
      y: -76,
      fromRotate: 18,
      toRotate: 8,
      delay: 0.035,
      chipClass: "rounded-full bg-bulb text-ink shadow-[0_10px_20px_-8px_rgba(36,32,30,0.32)]",
      sizeClass: "size-11",
      iconClass: "size-5",
      bobOffset: -4,
    },
    {
      Icon: NetworkIcon,
      x: 36,
      y: -60,
      fromRotate: -18,
      toRotate: 10,
      delay: 0.07,
      chipClass: "rounded-full bg-violet text-paper shadow-[0_10px_20px_-8px_rgba(36,32,30,0.32)]",
      sizeClass: "size-10",
      iconClass: "size-4",
      bobOffset: -3,
    },
    {
      Icon: ScanEyeIcon,
      x: 78,
      y: -40,
      fromRotate: 24,
      toRotate: -8,
      delay: 0.105,
      chipClass: "rounded-full bg-ink text-paper shadow-[0_10px_20px_-8px_rgba(36,32,30,0.38)]",
      sizeClass: "size-10",
      iconClass: "size-4",
      bobOffset: -4,
    },
    {
      Icon: CpuIcon,
      x: -44,
      y: -88,
      fromRotate: -26,
      toRotate: 14,
      delay: 0.14,
      chipClass: "text-dino",
      sizeClass: "size-6",
      iconClass: "size-5",
      bobOffset: -3,
    },
  ],
  ui: [
    {
      Icon: PaletteIcon,
      x: -66,
      y: -50,
      fromRotate: -24,
      toRotate: -12,
      delay: 0,
      chipClass: "rounded-full bg-violet text-paper shadow-[0_10px_20px_-8px_rgba(36,32,30,0.32)]",
      sizeClass: "size-11",
      iconClass: "size-5",
      bobOffset: -4,
    },
    {
      Icon: ComponentIcon,
      x: -16,
      y: -74,
      fromRotate: 16,
      toRotate: 7,
      delay: 0.035,
      chipClass: "rounded-full bg-blush text-ink shadow-[0_10px_20px_-8px_rgba(36,32,30,0.32)]",
      sizeClass: "size-12",
      iconClass: "size-5",
      bobOffset: -5,
    },
    {
      Icon: PenToolIcon,
      x: 36,
      y: -60,
      fromRotate: -16,
      toRotate: 12,
      delay: 0.07,
      chipClass: "rounded-full bg-bulb text-ink shadow-[0_10px_20px_-8px_rgba(36,32,30,0.32)]",
      sizeClass: "size-10",
      iconClass: "size-4",
      bobOffset: -3,
    },
    {
      Icon: LayersIcon,
      x: 78,
      y: -40,
      fromRotate: 22,
      toRotate: -9,
      delay: 0.105,
      chipClass: "rounded-full bg-ink text-paper shadow-[0_10px_20px_-8px_rgba(36,32,30,0.38)]",
      sizeClass: "size-10",
      iconClass: "size-4",
      bobOffset: -4,
    },
    {
      Icon: WandSparklesIcon,
      x: 56,
      y: -86,
      fromRotate: -26,
      toRotate: 14,
      delay: 0.14,
      chipClass: "text-violet",
      sizeClass: "size-6",
      iconClass: "size-5",
      bobOffset: -3,
    },
  ],
};

const STACK_TILTS = [-3.2, 2.4, -1.8, 3.1, -2.6, 1.9, 2.8, -2.9, 1.6, -2.2, 3.0, -1.5];
const STACK_Y_OFFSETS = [-4, 5, -2, 6, -5, 3, -3, 5, -4, 4, -2, 3];

type StackBucket = "all" | "web" | "data" | "design";

const STACK_BUCKETS: { id: StackBucket; label: string; cursor: "bulb" | "cobalt" | "dino" | "violet" }[] = [
  { id: "all", label: "All", cursor: "bulb" },
  { id: "web", label: "Web", cursor: "cobalt" },
  { id: "data", label: "Data & AI", cursor: "dino" },
  { id: "design", label: "Design & Motion", cursor: "violet" },
];

const TIMELINES = ["ASAP", "2–4 weeks", "Flexible"] as const;
type TimelineOption = (typeof TIMELINES)[number];

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(cb: () => void) {
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}
const getReducedMotionSnapshot = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
const usePrefersReducedMotion = () =>
  useSyncExternalStore(subscribeReducedMotion, getReducedMotionSnapshot, () => false);

function formatIdr(amount: number) {
  return `Rp ${new Intl.NumberFormat("id-ID").format(amount)}`;
}

function getBucket(category: string): Exclude<StackBucket, "all"> {
  if (category === "data") return "data";
  if (category === "design" || category === "tool" || category === "platform") return "design";
  return "web";
}

function getBucketDotClass(category: string) {
  const bucket = getBucket(category);
  if (bucket === "data") return "bg-dino";
  if (bucket === "design") return "bg-violet";
  return "bg-cobalt";
}

function getTabLabel(service: ServiceItem) {
  if (TAB_LABELS_BY_ID[service.id]) {
    return TAB_LABELS_BY_ID[service.id];
  }
  return service.title.length <= 22 ? service.title : service.title.split(/[&:–—]/)[0].trim();
}

function getParticlePreset(service: ServiceItem, idx: number): ParticleSpec[] {
  if (service.id === "svc-web") return PARTICLE_PRESETS.web;
  if (service.id === "svc-tools") return PARTICLE_PRESETS.tools;
  if (service.id === "svc-data") return PARTICLE_PRESETS.data;
  if (service.id === "svc-ui") return PARTICLE_PRESETS.ui;

  const title = service.title.toLowerCase();
  if (/\b(ai|ml|data|vision|pipeline|model)\b/.test(title)) return PARTICLE_PRESETS.data;
  if (/\b(design|ui|ux|figma|brand|motion)\b/.test(title)) return PARTICLE_PRESETS.ui;
  if (/\b(dashboard|system|tool|admin|portal)\b/.test(title)) return PARTICLE_PRESETS.tools;
  if (/\b(web|app|site)\b/.test(title)) return PARTICLE_PRESETS.web;

  const fallbackOrder = [PARTICLE_PRESETS.web, PARTICLE_PRESETS.tools, PARTICLE_PRESETS.data, PARTICLE_PRESETS.ui];
  return fallbackOrder[idx % fallbackOrder.length];
}

function getParticleStageClass(idx: number, total: number): string {
  if (idx === 0) return "right-[22%] lg:right-[26%]";
  if (total > 1 && idx === total - 1) return "right-[36%] lg:right-[40%]";
  if (idx === 1) return "right-[22%] lg:right-[26%]";
  return "right-[24%] lg:right-[27%]";
}

function FolderParticles({
  visible,
  service,
  idx,
  total,
}: {
  visible: boolean;
  service: ServiceItem;
  idx: number;
  total: number;
}) {
  const particles = getParticlePreset(service, idx);
  const stageClass = getParticleStageClass(idx, total);

  return (
    <div
      data-folder-particles
      aria-hidden
      className={cn("pointer-events-none absolute top-7 z-0 hidden sm:block", stageClass)}
    >
      <AnimatePresence>
        {visible &&
          particles.map((p, i) => {
            const Icon = p.Icon;
            return (
              <motion.div
                key={i}
                data-particle-item
                initial={{ opacity: 0, x: 0, y: 24, scale: 0.25, rotate: p.fromRotate }}
                animate={{
                  opacity: 1,
                  x: p.x,
                  y: p.y,
                  scale: 1,
                  rotate: p.toRotate,
                }}
                exit={{
                  opacity: 0,
                  y: 16,
                  scale: 0.35,
                  transition: { duration: 0.16, ease: "easeIn" },
                }}
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 18,
                  delay: p.delay,
                }}
                className="absolute top-0 left-0"
              >
                <motion.span
                  animate={{ y: [0, p.bobOffset, 0] }}
                  transition={{
                    duration: 2.4 + (i % 3) * 0.35,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: p.delay,
                  }}
                  className={cn("grid place-items-center", p.sizeClass, p.chipClass)}
                >
                  <Icon className={p.iconClass} strokeWidth={2.25} />
                </motion.span>
              </motion.div>
            );
          })}
      </AnimatePresence>
    </div>
  );
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function hashUnit(seed: number): number {
  let x = seed >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

function getMessyPose(itemId: string, idx: number, tick: number) {
  if (tick === 0) {
    return {
      rotate: STACK_TILTS[idx % STACK_TILTS.length],
      y: STACK_Y_OFFSETS[idx % STACK_Y_OFFSETS.length],
      x: 0,
    };
  }

  const base = hashString(itemId);
  const mag = 1.6 + hashUnit(base + tick * 131) * 4.2;
  const sign = hashUnit(base + tick * 257) >= 0.5 ? 1 : -1;
  const y = Math.round((hashUnit(base + tick * 389) * 17 - 8) * 10) / 10;
  const x = Math.round((hashUnit(base + tick * 503) * 6 - 3) * 10) / 10;
  return {
    rotate: Math.round(sign * mag * 10) / 10,
    y,
    x,
  };
}

function getTabOffset(idx: number, total: number): { className: string; style?: React.CSSProperties } {
  if (total <= 1 || idx === 0) {
    return { className: "" };
  }
  if (idx === total - 1) {
    return { className: "ml-auto" };
  }
  if (total === 4 && idx === 1) {
    return { className: "ml-[14%] sm:ml-[23%]" };
  }
  if (total === 4 && idx === 2) {
    return { className: "ml-[26%] sm:ml-[47%]" };
  }
  const offsetPercent = Math.min(46, Math.max(12, Math.round((idx / (total - 1)) * 52)));
  return { className: "", style: { marginLeft: `${offsetPercent}%` } };
}

function TrapezoidTab({
  bg,
  dotClass,
  label,
  inBrief,
}: {
  bg: string;
  dotClass: string;
  label: string;
  inBrief: boolean;
}) {
  return (
    <div className="inline-flex max-w-full items-end">
      <svg
        viewBox="0 0 28 38"
        preserveAspectRatio="none"
        aria-hidden
        className="-mr-px block h-[30px] w-[22px] shrink-0 sm:h-[38px] sm:w-[28px]"
      >
        <path d="M0,38 C6,38 9,35 12,29 L20,9 C22.5,3 25,0 28,0 L28,38 Z" fill={bg} />
      </svg>

      <span
        style={{ backgroundColor: bg }}
        className="inline-flex h-[30px] min-w-0 items-center gap-1.5 px-2 sm:h-[38px] sm:gap-2 sm:px-3.5"
      >
        {inBrief ? (
          <span className="grid size-4 shrink-0 place-items-center rounded-full bg-dino text-paper" aria-hidden>
            <CheckIcon className="size-2.5" />
          </span>
        ) : (
          <span className={cn("size-2 shrink-0 rounded-full", dotClass)} aria-hidden />
        )}
        <span className="truncate font-sans text-[11px] font-medium whitespace-nowrap text-ink sm:text-sm">
          {label}
        </span>
      </span>

      <svg
        viewBox="0 0 28 38"
        preserveAspectRatio="none"
        aria-hidden
        className="-ml-px block h-[30px] w-[22px] shrink-0 sm:h-[38px] sm:w-[28px]"
      >
        <path d="M0,0 C3,0 5.5,3 8,9 L16,29 C19,35 22,38 28,38 L0,38 Z" fill={bg} />
      </svg>
    </div>
  );
}

function buildBriefHref(
  whatsappNumber: string | null,
  email: string | null,
  titles: string[],
  timeline: TimelineOption,
) {
  const message = `Hi Fattah! I'd like to discuss a project:\n- Scope: ${titles.join(", ")}\n- Timeline: ${timeline}`;
  if (whatsappNumber) {
    return {
      href: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
      external: true,
      label: "Send brief on WhatsApp",
    };
  }
  if (email) {
    return {
      href: `mailto:${email}?subject=${encodeURIComponent("Project Brief")}&body=${encodeURIComponent(message)}`,
      external: false,
      label: "Send brief via Email",
    };
  }
  return {
    href: "#contact",
    external: false,
    label: "Continue to Contact",
  };
}

export function ServicesSection({
  services,
  stack,
  whatsappNumber,
  email,
}: {
  services: ServiceItem[];
  stack: StackPillItem[];
  whatsappNumber: string | null;
  email: string | null;
}) {
  const reduce = usePrefersReducedMotion();
  const binderRef = useRef<HTMLDivElement>(null);
  const binderInView = useInView(binderRef, { once: true, amount: 0.15 });

  const serviceList = services.length > 0 ? services : DEFAULT_SERVICES;
  const stackList = stack.length > 0 ? stack : DEFAULT_STACK;

  const [openId, setOpenId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [suppressHoverId, setSuppressHoverId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [timeline, setTimeline] = useState<TimelineOption>("2–4 weeks");
  const [stackFilter, setStackFilter] = useState<StackBucket>("all");
  const [shuffleTick, setShuffleTick] = useState(0);

  const toggleFolder = (id: string) => {
    setOpenId((prev) => {
      if (prev === id) {
        setSuppressHoverId(id);
        return null;
      }
      setSuppressHoverId(null);
      return id;
    });
  };

  const toggleBrief = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleSelectBucket = (bucketId: StackBucket) => {
    setStackFilter(bucketId);
    setShuffleTick((tick) => tick + 1);
  };

  const selectedServices = serviceList.filter((s) => selectedIds.includes(s.id));
  const openService = serviceList.find((s) => s.id === openId) ?? null;
  const pricedSelection = selectedServices.every((s) => s.priceFrom !== null);
  const estimatedTotal = pricedSelection
    ? selectedServices.reduce((sum, s) => sum + (s.priceFrom ?? 0), 0)
    : null;
  const briefCta = buildBriefHref(
    whatsappNumber,
    email,
    selectedServices.map((s) => s.title),
    timeline,
  );

  const filteredStack =
    stackFilter === "all" ? stackList : stackList.filter((item) => getBucket(item.category) === stackFilter);

  const visibleStack =
    shuffleTick > 0 && !reduce
      ? [...filteredStack].sort((a, b) => {
          const scoreA = hashUnit(hashString(a.id) + shuffleTick * 73);
          const scoreB = hashUnit(hashString(b.id) + shuffleTick * 73);
          return scoreA - scoreB;
        })
      : filteredStack;

  return (
    <section id="services" className={cn(styles.section, "py-20 sm:py-28")}>
      <div className="mx-auto max-w-[90rem] px-5 sm:px-10 lg:px-16 xl:px-24">
        {/* Header */}
        <div>
          <h2 className="pr-24 font-display text-[clamp(2.6rem,8vw,6.8rem)] leading-[0.88] text-ink uppercase sm:pr-0">
            What we can <span className="text-violet">build</span>
          </h2>
          <p className="mt-4 max-w-[46ch] text-pretty text-base leading-relaxed text-ink-soft sm:text-lg">
            Pick a folder below to pull out the sheet and add what you need to a quick brief.
          </p>
        </div>

        {/* Physical Sloped Manila-Folder Binder */}
        <div ref={binderRef} className="mt-10 pt-2 sm:mt-12">
          <div className="relative">
            {serviceList.map((service, idx) => {
              const theme = FOLDER_THEMES[idx % FOLDER_THEMES.length];
              const isOpen = openId === service.id;
              const inBrief = selectedIds.includes(service.id);
              const tabLabel = getTabLabel(service);
              const tabOffset = getTabOffset(idx, serviceList.length);

              const isLast = idx === serviceList.length - 1;
              const shouldPeek = !reduce && !isOpen && hoveredId === service.id && suppressHoverId !== service.id;

              return (
                <motion.div
                  key={service.id}
                  data-folder-sleeve
                  style={{ zIndex: 10 + idx }}
                  initial={reduce ? false : { opacity: 0, y: 48 }}
                  animate={binderInView || reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 48 }}
                  transition={{
                    type: "spring",
                    stiffness: 280,
                    damping: 24,
                    delay: reduce ? 0 : idx * 0.09,
                  }}
                  onMouseEnter={() => setHoveredId(service.id)}
                  onMouseLeave={() => {
                    setHoveredId((prev) => (prev === service.id ? null : prev));
                    setSuppressHoverId((prev) => (prev === service.id ? null : prev));
                  }}
                  className={cn("relative", idx > 0 && "-mt-[44px] sm:-mt-[74px]")}
                >
                  <motion.div
                    animate={{ y: shouldPeek ? -10 : 0 }}
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    className={cn(styles.folderCardShadow, "relative")}
                  >
                    <FolderParticles
                      visible={shouldPeek}
                      service={service}
                      idx={idx}
                      total={serviceList.length}
                    />

                    {/* Layer 1: Clickable Folder Ridge & Sloped Trapezoid Tab */}
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleFolder(service.id)}
                      data-folder-trigger
                      data-cursor="cta"
                      data-cursor-label={isOpen ? "CLOSE" : "OPEN"}
                      data-cursor-accent={theme.cursorAccent}
                      className="relative z-10 block w-full text-left"
                    >
                      <div className="relative z-10 flex w-full items-end px-5 sm:px-6">
                        <div className={cn("inline-flex max-w-full sm:max-w-[55%]", tabOffset.className)} style={tabOffset.style}>
                          <TrapezoidTab
                            bg={theme.bg}
                            dotClass={theme.dotClass}
                            label={tabLabel}
                            inBrief={inBrief}
                          />
                        </div>
                      </div>

                      <div
                        data-folder-ridge
                        style={{ backgroundColor: theme.bg }}
                        className={cn(
                          styles.folderBody,
                          "flex flex-nowrap items-start justify-between gap-3 rounded-t-[1.25rem] px-4 pt-3.5 pb-2.5 sm:items-center sm:gap-4 sm:rounded-t-[1.5rem] sm:px-8 sm:pt-5 sm:pb-3.5",
                        )}
                      >
                        <h3 className="min-w-0 flex-1 text-balance font-display text-[1.375rem] leading-[1.02] text-ink uppercase sm:text-3xl sm:leading-none lg:text-[2.25rem]">
                          {service.title}
                        </h3>

                        <span className="mt-0.5 inline-flex shrink-0 items-center gap-2 text-xs font-medium text-ink-soft sm:mt-0 sm:text-sm">
                          {inBrief ? (
                            <span className="inline-flex items-center gap-1.5 text-dino">
                              <CheckIcon className="size-4" aria-hidden />
                              In brief
                            </span>
                          ) : (
                            <>
                              {service.priceNote && <span className="hidden sm:inline">{service.priceNote}</span>}
                              {isOpen ? (
                                <FolderOpenIcon className="size-4 text-ink" aria-hidden />
                              ) : (
                                <ArrowUpRightIcon className="size-4 text-ink" aria-hidden />
                              )}
                            </>
                          )}
                        </span>
                      </div>
                    </button>

                    {/* Layer 2: Zero-Padding Seamless Collapse Container */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          data-folder-collapse
                          initial={reduce ? { opacity: 0 } : { height: 0 }}
                          animate={reduce ? { opacity: 1 } : { height: "auto" }}
                          exit={reduce ? { opacity: 0 } : { height: 0 }}
                          transition={{
                            duration: reduce ? 0 : 0.32,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          style={{ backgroundColor: theme.bg }}
                          className="overflow-hidden"
                        >
                          <motion.div
                            initial={reduce ? false : { y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={reduce ? { opacity: 0 } : { y: 10, opacity: 0 }}
                            transition={{
                              duration: reduce ? 0 : 0.24,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="px-2.5 pt-1.5 pb-3 sm:px-6 sm:pt-3 sm:pb-6"
                          >
                            <div
                              data-folder-paper
                              data-cursor="card"
                              data-cursor-label={tabLabel}
                              data-cursor-accent={theme.cursorAccent}
                              className={cn(
                                styles.paperSheetShadow,
                                "rounded-t-[1.15rem] rounded-b-[0.75rem] bg-[#fbfaf7] p-4 text-ink sm:p-8 lg:p-10",
                              )}
                            >
                              <div className="flex items-start justify-between gap-4">
                                <p className="max-w-[52ch] text-pretty text-base leading-relaxed text-ink-soft sm:text-lg">
                                  {service.description}
                                </p>

                                <button
                                  type="button"
                                  aria-label={`Close ${service.title}`}
                                  onClick={() => toggleFolder(service.id)}
                                  data-cursor="cta"
                                  data-cursor-label="CLOSE"
                                  data-cursor-accent="blush"
                                  className="grid size-9 shrink-0 place-items-center rounded-full bg-paper-deep/65 text-ink transition-colors hover:bg-ink hover:text-paper"
                                >
                                  <XIcon className="size-4" aria-hidden />
                                </button>
                              </div>

                              <div className="mt-5 grid gap-6 sm:mt-7 sm:gap-7 lg:grid-cols-12 lg:items-end">
                                <div className="lg:col-span-7">
                                  {service.features.length > 0 && (
                                    <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                                      {service.features.map((feat) => (
                                        <li key={feat} className="flex items-start gap-2.5 text-sm text-ink sm:text-base">
                                          <span
                                            className={cn(
                                              "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                                              theme.checkClass,
                                            )}
                                            aria-hidden
                                          >
                                            <CheckIcon className="size-3" />
                                          </span>
                                          <span className="leading-snug">{feat}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-end justify-between gap-4 lg:col-span-5 lg:flex-col lg:items-end">
                                  <div className="lg:text-right">
                                    <p className="font-display text-xl leading-tight text-ink uppercase sm:text-2xl">
                                      {service.priceFrom !== null ? `From ${formatIdr(service.priceFrom)}` : "Custom scope"}
                                    </p>
                                    {service.priceNote && (
                                      <p className="mt-0.5 text-xs text-ink-soft sm:text-sm">{service.priceNote}</p>
                                    )}
                                  </div>

                                  <button
                                    type="button"
                                    aria-pressed={inBrief}
                                    onClick={() => toggleBrief(service.id)}
                                    data-cursor="cta"
                                    data-cursor-label={inBrief ? "ADDED" : "ADD BRIEF"}
                                    data-cursor-accent={inBrief ? "dino" : theme.cursorAccent}
                                    className={cn(
                                      "inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 font-display text-sm tracking-wide uppercase transition-colors",
                                      inBrief ? "bg-dino text-paper" : "bg-ink text-paper hover:bg-violet",
                                    )}
                                  >
                                    {inBrief ? (
                                      <>
                                        <CheckIcon className="size-4" aria-hidden />
                                        In brief
                                      </>
                                    ) : (
                                      <>
                                        <PlusIcon className="size-4" aria-hidden />
                                        Add to brief
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Layer 3: Constant Solid Bottom Tuck Skirt */}
                    <div
                      aria-hidden
                      style={{ backgroundColor: theme.bg }}
                      className={cn("-mt-px w-full", isLast ? "h-[32px] sm:h-[42px]" : "h-[54px] sm:h-[88px]")}
                    />
                  </motion.div>
                </motion.div>
              );
            })}

            {/* Front Binder Pocket Lip */}
            <div
              data-binder-lip
              data-cursor-theme="dark"
              className="relative z-50 -mt-[24px] flex flex-wrap items-center justify-between gap-3 rounded-t-[0.75rem] rounded-b-[1.5rem] bg-ink px-4 py-3.5 text-paper sm:-mt-[32px] sm:px-8 sm:py-5"
            >
              <span className="font-display text-lg tracking-wide uppercase sm:text-xl">
                {openService ? openService.title : `${serviceList.length} services inside`}
              </span>

              <span className="text-xs text-paper/75 sm:text-sm">
                {selectedServices.length > 0 ? (
                  `${selectedServices.length} in brief`
                ) : (
                  <>
                    <span className="sm:hidden">Tap a folder for details</span>
                    <span className="hidden sm:inline">Click any folder to pull out details</span>
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Live Brief Bar */}
        <AnimatePresence>
          {selectedServices.length > 0 && (
            <motion.div
              data-cursor-theme="dark"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 360, damping: 26 }}
              className={cn(styles.briefStub, "mt-6 rounded-[1.5rem] p-6 sm:rounded-[1.75rem] sm:p-8")}
            >
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-display text-xl tracking-wide text-bulb uppercase">
                      Your project brief ({selectedServices.length})
                    </span>
                    <span className="text-sm text-paper/70">
                      {estimatedTotal !== null ? `From ${formatIdr(estimatedTotal)}` : "Custom quote"}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {selectedServices.map((svc) => (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => toggleBrief(svc.id)}
                        aria-label={`Remove ${svc.title} from brief`}
                        data-cursor="cta"
                        data-cursor-label="REMOVE"
                        data-cursor-accent="blush"
                        className="inline-flex items-center gap-2 rounded-full bg-paper/12 px-3.5 py-1.5 text-sm font-medium text-paper transition-colors hover:bg-blush hover:text-ink"
                      >
                        {svc.title}
                        <XIcon className="size-3.5" aria-hidden />
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="mr-1 text-xs text-paper/60">Timeline</span>
                    {TIMELINES.map((opt) => {
                      const active = timeline === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setTimeline(opt)}
                          data-cursor="cta"
                          data-cursor-label={opt}
                          data-cursor-accent="sky"
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                            active ? "bg-paper text-ink" : "bg-paper/10 text-paper/80 hover:bg-paper/20",
                          )}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <a
                  href={briefCta.href}
                  target={briefCta.external ? "_blank" : undefined}
                  rel={briefCta.external ? "noopener noreferrer" : undefined}
                  data-cursor="cta"
                  data-cursor-label="WHATSAPP"
                  data-cursor-accent="dino"
                  className="inline-flex h-13 w-fit shrink-0 items-center gap-3 rounded-full bg-dino px-6 font-display text-lg tracking-wide text-paper uppercase transition-transform hover:-rotate-2"
                >
                  <MessageCircleIcon className="size-5" aria-hidden />
                  {briefCta.label}
                  <ArrowUpRightIcon className="size-4" aria-hidden />
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Live Shuffling Messy Borderless Everyday Stack */}
        <div className="mt-20 pt-4 sm:mt-24">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <h3 className="font-display text-3xl text-ink uppercase sm:text-5xl">
              Everyday <span className="text-dino">stack</span>
            </h3>

            <div
              role="group"
              aria-label="Filter tools by discipline"
              className="inline-flex w-fit flex-wrap items-center gap-1 rounded-full bg-paper-deep p-1"
            >
              {STACK_BUCKETS.map((bucket) => {
                const active = stackFilter === bucket.id;
                return (
                  <button
                    key={bucket.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectBucket(bucket.id)}
                    data-cursor="cta"
                    data-cursor-label={bucket.label}
                    data-cursor-accent={bucket.cursor}
                    className={cn(
                      "relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                      active ? "text-paper" : "text-ink-soft hover:text-ink",
                    )}
                  >
                    {active && !reduce && (
                      <motion.span
                        layoutId="stack-filter-pill"
                        transition={{ type: "spring", stiffness: 460, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-ink"
                        aria-hidden
                      />
                    )}
                    {active && reduce && <span className="absolute inset-0 rounded-full bg-ink" aria-hidden />}
                    <span className="relative z-10">{bucket.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-3.5 py-3 sm:gap-x-4 sm:gap-y-4">
            <AnimatePresence mode="popLayout">
              {visibleStack.map((item, idx) => {
                const dotClass = getBucketDotClass(item.category);
                const pose = getMessyPose(item.id, idx, shuffleTick);

                const content = (
                  <span className="inline-flex items-center gap-2.5 rounded-2xl bg-[#f4f3ef] px-4 py-3 text-sm font-medium text-ink transition-colors hover:bg-white hover:shadow-[0_10px_24px_-12px_rgba(36,32,30,0.22)] sm:px-5 sm:py-3.5 sm:text-base">
                    {item.iconPath ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill={item.iconHex ? `#${item.iconHex}` : "currentColor"}
                        className="size-4 shrink-0 sm:size-[18px]"
                        aria-hidden
                      >
                        <path d={item.iconPath} />
                      </svg>
                    ) : (
                      <span className={cn("size-2 shrink-0 rounded-full", dotClass)} aria-hidden />
                    )}
                    <span className="whitespace-nowrap">{item.name}</span>
                  </span>
                );

                return (
                  <motion.div
                    key={item.id}
                    data-stack-pill
                    data-stack-id={item.id}
                    layout={!reduce}
                    initial={
                      reduce
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.9, rotate: pose.rotate * 1.4, x: pose.x, y: pose.y + 8 }
                    }
                    animate={{
                      opacity: 1,
                      scale: 1,
                      rotate: reduce ? 0 : pose.rotate,
                      x: reduce ? 0 : pose.x,
                      y: reduce ? 0 : pose.y,
                    }}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.12 } }}
                    whileHover={reduce ? undefined : { rotate: 0, x: 0, y: -6, scale: 1.06, zIndex: 20 }}
                    whileTap={reduce ? undefined : { scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 320, damping: 21, mass: 0.9 }}
                    className="relative"
                  >
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="cta"
                        data-cursor-label={item.name}
                        data-cursor-accent="sky"
                      >
                        {content}
                      </a>
                    ) : (
                      <div data-cursor="card" data-cursor-label={item.category} data-cursor-accent="violet">
                        {content}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
