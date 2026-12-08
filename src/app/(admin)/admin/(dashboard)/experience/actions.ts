"use server";

import { refresh, updateTag } from "next/cache";
import { dbError, invalid, succeeded, type ActionState } from "@/lib/cms/action-state";
import { requireAdmin } from "@/lib/cms/auth";
import { CMS_TAG } from "@/lib/cms/constants";
import { experienceSchema, formToObject } from "@/lib/cms/schemas";

export async function saveExperience(id: number | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const parsed = experienceSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  const { error } = id
    ? await supabase.from("experiences").update(parsed.data).eq("id", id)
    : await supabase.from("experiences").insert(parsed.data);
  if (error) return dbError(error);

  updateTag(CMS_TAG);
  refresh();
  return succeeded(id ? "Experience saved" : "Experience added");
}

export async function deleteExperience(id: number): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("experiences").delete().eq("id", id);
  if (error) return dbError(error);
  updateTag(CMS_TAG);
  refresh();
  return succeeded("Experience deleted");
}
