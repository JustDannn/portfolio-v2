"use server";

import { refresh, updateTag } from "next/cache";
import { dbError, invalid, succeeded, type ActionState } from "@/lib/cms/action-state";
import { requireAdmin } from "@/lib/cms/auth";
import { CMS_TAG } from "@/lib/cms/constants";
import { formToObject, serviceSchema } from "@/lib/cms/schemas";

export async function saveService(id: number | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const parsed = serviceSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  const { error } = id
    ? await supabase.from("services").update(parsed.data).eq("id", id)
    : await supabase.from("services").insert(parsed.data);
  if (error) return dbError(error);

  updateTag(CMS_TAG);
  refresh();
  return succeeded(id ? "Service saved" : "Service added");
}

export async function deleteService(id: number): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) return dbError(error);
  updateTag(CMS_TAG);
  refresh();
  return succeeded("Service deleted");
}
