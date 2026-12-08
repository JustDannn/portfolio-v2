"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { dbError, failed, invalid, succeeded, type ActionState } from "@/lib/cms/action-state";
import { requireAdmin } from "@/lib/cms/auth";
import { CMS_TAG } from "@/lib/cms/constants";
import { formToObject, projectSchema } from "@/lib/cms/schemas";

type Admin = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

async function setStack(supabase: Admin, projectId: number, stackIds: number[]) {
  const del = await supabase.from("project_stack").delete().eq("project_id", projectId);
  if (del.error) return del.error;
  if (stackIds.length === 0) return null;
  const ins = await supabase
    .from("project_stack")
    .insert(stackIds.map((stack_item_id) => ({ project_id: projectId, stack_item_id })));
  return ins.error;
}

export async function createProject(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const parsed = projectSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  const { stack_ids, ...row } = parsed.data;
  const { data, error } = await supabase.from("projects").insert(row).select("id").single();
  if (error) return dbError(error, "slug");

  const stackError = await setStack(supabase, data.id, stack_ids);
  updateTag(CMS_TAG);
  if (stackError) return failed(`Project created, but the stack didn't save: ${stackError.message}`);
  redirect(`/admin/projects/${data.id}`);
}

export async function updateProject(id: number, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const parsed = projectSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  const { stack_ids, ...row } = parsed.data;
  const { error } = await supabase.from("projects").update(row).eq("id", id);
  if (error) return dbError(error, "slug");

  const stackError = await setStack(supabase, id, stack_ids);
  updateTag(CMS_TAG);
  refresh();
  if (stackError) return failed(`Saved, but the stack didn't update: ${stackError.message}`);
  return succeeded("Project saved");
}

export async function deleteProject(id: number): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return dbError(error);
  updateTag(CMS_TAG);
  refresh();
  return succeeded("Project deleted");
}
