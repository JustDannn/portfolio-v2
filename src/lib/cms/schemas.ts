import { z } from "zod";
import { EMPLOYMENT_TYPES, PROJECT_CATEGORIES, STACK_CATEGORIES } from "./constants";

// FormData gives strings (or nothing for unchecked switches). These helpers
// turn them into the column types.
const text = z.string().trim();
const required = text.min(1, "Required");
const optionalText = text.optional().transform((v) => (v ? v : null));
const optionalUrl = text
  .optional()
  .refine((v) => !v || URL.canParse(v), "Enter a full URL starting with https://")
  .transform((v) => (v ? v : null));
const checkbox = z.string().optional().transform((v) => v === "on");
const sortOrder = z.coerce.number().int().catch(0);
const optionalInt = text
  .optional()
  .transform((v) => (v ? Number(v) : null))
  .pipe(z.number().int("Whole number only").nullable());

function json<T extends z.ZodType>(schema: T) {
  return z
    .string()
    .transform((s, ctx) => {
      try {
        return JSON.parse(s) as unknown;
      } catch {
        ctx.addIssue({ code: "custom", message: "Invalid data" });
        return z.NEVER;
      }
    })
    .pipe(schema);
}

const slug = required.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lowercase letters, numbers and dashes only");

export const projectSchema = z.object({
  title: required,
  slug,
  category: z.enum(PROJECT_CATEGORIES).default("web"),
  summary: text.default(""),
  problem: optionalText,
  design_process: optionalText,
  solution: optionalText,
  result: optionalText,
  role: optionalText,
  client: optionalText,
  year: optionalInt.refine((v) => v === null || (v >= 2000 && v <= 2100), "Year between 2000 and 2100"),
  highlights: json(z.array(z.object({ value: required, label: required }))),
  color_palette: json(
    z.array(
      z.object({
        name: required,
        hex: required.regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Use hex like #1e9a64"),
      }),
    ),
  ).default([]),
  typography: json(
    z.array(
      z.object({
        role: required,
        family: required,
        note: text.optional().default(""),
      }),
    ),
  ).default([]),
  cover_path: optionalText,
  design_gallery_paths: json(z.array(z.string())).default([]),
  gallery_paths: json(z.array(z.string())).default([]),
  live_url: optionalUrl,
  repo_url: optionalUrl,
  featured: checkbox,
  published: checkbox,
  sort_order: sortOrder,
  stack_ids: json(z.array(z.number().int())),
});

export const stackItemSchema = z.object({
  name: required,
  category: z.enum(STACK_CATEGORIES),
  icon: optionalText,
  url: optionalUrl,
  published: checkbox,
  sort_order: sortOrder,
});

export const experienceSchema = z
  .object({
    role: required,
    organization: required,
    organization_url: optionalUrl,
    location: optionalText,
    employment_type: z
      .enum(EMPLOYMENT_TYPES)
      .or(z.literal(""))
      .optional()
      .transform((v) => v || null),
    start_date: z.iso.date("Pick a start date"),
    current: checkbox,
    end_date: z.iso.date().or(z.literal("")).optional(),
    description: text.default(""),
    published: checkbox,
    sort_order: sortOrder,
  })
  .transform(({ current, end_date, ...rest }) => ({
    ...rest,
    end_date: current || !end_date ? null : end_date,
  }))
  .refine((v) => !v.end_date || v.end_date >= v.start_date, {
    message: "End date can't be before the start date",
    path: ["end_date"],
  });

export const serviceSchema = z.object({
  title: required,
  description: text.default(""),
  price_from: optionalInt.refine((v) => v === null || v >= 0, "Can't be negative"),
  price_note: optionalText,
  features: json(z.array(required)),
  published: checkbox,
  sort_order: sortOrder,
});

export const siteSettingsSchema = z.object({
  full_name: text.default(""),
  headline: text.default(""),
  bio: text.default(""),
  location: optionalText,
  availability: optionalText,
  whatsapp: text
    .optional()
    .transform((v) => (v ? v.replace(/[\s+-]/g, "") : null))
    .refine((v) => v === null || /^\d{8,15}$/.test(v), "Digits with country code, e.g. 6281234567890"),
  email: text
    .optional()
    .refine((v) => !v || z.email().safeParse(v).success, "Enter a valid email")
    .transform((v) => (v ? v : null)),
  resume_url: optionalUrl,
  avatar_path: optionalText,
  socials: json(z.array(z.object({ label: required, url: required.refine((v) => URL.canParse(v), "Full URL") }))),
});

export function formToObject(formData: FormData) {
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$ACTION")) out[key] = value;
  }
  return out;
}
