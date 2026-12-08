import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { CMS_TAG } from "./constants";

// Public-site reads. Cached across requests and invalidated by the admin's
// Server Actions via updateTag(CMS_TAG), so pages stay static until you edit.

export async function getSiteSettings() {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  const { data, error } = await createPublicClient().from("site_settings").select("*").single();
  if (error) throw error;
  return data;
}

const projectSelect = "*, stack:project_stack(item:stack_items(id, name, icon, category))";

export async function getProjects() {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  const { data, error } = await createPublicClient()
    .from("projects")
    .select(projectSelect)
    .eq("published", true)
    .order("sort_order")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getProjectBySlug(slug: string) {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  const { data, error } = await createPublicClient()
    .from("projects")
    .select(projectSelect)
    .eq("published", true)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getStack() {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  const { data, error } = await createPublicClient()
    .from("stack_items")
    .select("*")
    .eq("published", true)
    .order("sort_order")
    .order("name");
  if (error) throw error;
  return data;
}

// Current job first (no end date), then most recent.
export async function getExperiences() {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  const { data, error } = await createPublicClient()
    .from("experiences")
    .select("*")
    .eq("published", true)
    .order("end_date", { ascending: false, nullsFirst: true })
    .order("start_date", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getServices() {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  const { data, error } = await createPublicClient()
    .from("services")
    .select("*")
    .eq("published", true)
    .order("sort_order");
  if (error) throw error;
  return data;
}
