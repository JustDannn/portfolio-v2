import "server-only";
import * as simpleIcons from "simple-icons";
import type { SimpleIcon } from "simple-icons";

export interface ResolvedSimpleIcon {
  path: string;
  hex: string;
}

const ALIAS_MAP: Record<string, string> = {
  "next.js": "nextdotjs",
  nextjs: "nextdotjs",
  "tailwind css": "tailwindcss",
  tailwind: "tailwindcss",
  "supabase / sql": "supabase",
  "pytorch & yolo": "pytorch",
  "pandas & scipy": "pandas",
  motion: "framer",
  "framer motion": "framer",
  gsap: "gsap",
  greensock: "greensock",
};

let cachedIconMap: Map<string, ResolvedSimpleIcon> | null = null;

function isSimpleIcon(value: unknown): value is SimpleIcon {
  return (
    typeof value === "object" &&
    value !== null &&
    "slug" in value &&
    "path" in value &&
    "hex" in value &&
    typeof (value as SimpleIcon).slug === "string" &&
    typeof (value as SimpleIcon).path === "string"
  );
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace(/^#/, "");
  if (clean.length !== 6) return 0;
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  const linearize = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

function safeBrandHex(hex: string): string {
  return relativeLuminance(hex) > 0.72 ? "24201e" : hex;
}

function getIconMap(): Map<string, ResolvedSimpleIcon> {
  if (cachedIconMap) return cachedIconMap;
  const map = new Map<string, ResolvedSimpleIcon>();
  for (const entry of Object.values(simpleIcons)) {
    if (!isSimpleIcon(entry)) continue;
    const resolved: ResolvedSimpleIcon = {
      path: entry.path,
      hex: safeBrandHex(entry.hex),
    };
    map.set(entry.slug.toLowerCase(), resolved);
    const normalizedTitle = entry.title.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!map.has(normalizedTitle)) {
      map.set(normalizedTitle, resolved);
    }
  }
  cachedIconMap = map;
  return map;
}

function normalizeSlug(raw: string): string {
  return raw.trim().toLowerCase().replace(/^si(?=[a-z0-9])/, "");
}

export function resolveSimpleIcon(
  iconSlug: string | null | undefined,
  fallbackName?: string,
): ResolvedSimpleIcon | null {
  const map = getIconMap();

  if (iconSlug && iconSlug.trim()) {
    const raw = iconSlug.trim().toLowerCase();
    const direct = map.get(raw) ?? map.get(normalizeSlug(raw));
    if (direct) return direct;
  }

  if (fallbackName && fallbackName.trim()) {
    const cleanName = fallbackName.trim().toLowerCase();
    const alias = ALIAS_MAP[cleanName];
    if (alias) {
      const hit = map.get(alias);
      if (hit) return hit;
    }

    const firstToken = cleanName.split(/[\/&]/)[0]?.trim() ?? "";
    const candidates = [
      cleanName,
      cleanName.replace(/\./g, "dot").replace(/[^a-z0-9]/g, ""),
      cleanName.replace(/[^a-z0-9]/g, ""),
      firstToken.replace(/\./g, "dot").replace(/[^a-z0-9]/g, ""),
      firstToken.replace(/[^a-z0-9]/g, ""),
    ];
    for (const candidate of candidates) {
      if (!candidate) continue;
      const hit = map.get(candidate);
      if (hit) return hit;
    }
  }

  return null;
}
