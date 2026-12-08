"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { failed, type ActionState } from "@/lib/cms/action-state";
import { isAdminClaims } from "@/lib/cms/auth-claims";
import { createClient } from "@/lib/supabase/server";

const credentials = z.object({
  email: z.email("Enter your email"),
  password: z.string().min(1, "Enter your password"),
});

export async function signIn(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return failed(parsed.error.issues[0]?.message ?? "Check your details");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return failed("Wrong email or password.");

  if (!isAdminClaims(data.user)) {
    await supabase.auth.signOut();
    return failed("This account doesn't have admin access.");
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
