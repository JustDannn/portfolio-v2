"use server";

import { refresh, updateTag } from "next/cache";
import { dbError, invalid, succeeded, type ActionState } from "@/lib/cms/action-state";
import { requireAdmin } from "@/lib/cms/auth";
import { CMS_TAG } from "@/lib/cms/constants";
import { formToObject, siteSettingsSchema } from "@/lib/cms/schemas";

export async function saveSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const parsed = siteSettingsSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  const { error } = await supabase.from("site_settings").update(parsed.data).eq("id", true);
  if (error) return dbError(error);

  updateTag(CMS_TAG);
  refresh();
  return succeeded("Settings saved");
}
