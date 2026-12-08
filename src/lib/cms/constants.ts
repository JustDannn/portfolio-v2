// Shared by server validation and client forms. Must match the CHECK
// constraints in supabase/migrations.
export const CMS_TAG = "cms";

export const STACK_CATEGORIES = [
  "language",
  "framework",
  "database",
  "data",
  "design",
  "tool",
  "platform",
] as const;

export const PROJECT_CATEGORIES = ["web", "ds"] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const EMPLOYMENT_TYPES = [
  "full-time",
  "part-time",
  "freelance",
  "contract",
  "internship",
  "volunteer",
  "organization",
] as const;

export const MEDIA_BUCKET = "media";
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/avif", "image/gif"];
