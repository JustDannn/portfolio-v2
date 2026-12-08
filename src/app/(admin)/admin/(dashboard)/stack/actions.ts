"use server";

import { refresh, updateTag } from "next/cache";
import { dbError, invalid, succeeded, type ActionState } from "@/lib/cms/action-state";
import { requireAdmin } from "@/lib/cms/auth";
import { CMS_TAG } from "@/lib/cms/constants";
import { formToObject, stackItemSchema } from "@/lib/cms/schemas";

export async function saveStackItem(id: number | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const parsed = stackItemSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  const { error } = id
    ? await supabase.from("stack_items").update(parsed.data).eq("id", id)
    : await supabase.from("stack_items").insert(parsed.data);
  if (error) return dbError(error, "name");

  updateTag(CMS_TAG);
  refresh();
  return succeeded(id ? "Stack item saved" : "Stack item added");
}

export async function deleteStackItem(id: number): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("stack_items").delete().eq("id", id);
  if (error) return dbError(error);
  updateTag(CMS_TAG);
  refresh();
  return succeeded("Stack item deleted");
}
