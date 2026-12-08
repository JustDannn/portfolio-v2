import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminClaims } from "./auth-claims";

// Call at the top of every admin page and Server Action. proxy.ts already
// redirects visitors, but actions can be invoked directly, and RLS is the
// final guard. getClaims() verifies the JWT; never trust getSession() here.
export async function requireAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect("/admin/login");
  if (!isAdminClaims(claims)) redirect("/admin/login?error=not-admin");
  return { supabase, email: typeof claims.email === "string" ? claims.email : null };
}
