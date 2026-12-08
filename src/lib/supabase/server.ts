// Server client with the visitor's session, for Server Components, Server
// Actions and Route Handlers in the admin. Reading cookies makes the route
// dynamic, so don't use this for public pages; use ./public instead.
import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import type { Database } from "./database.types";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./env";

export async function createClient() {
  // Supabase auth reads the clock (token expiry checks). Under Cache Components,
  // Date.now() during prerender is an error, so wait for a real request first.
  await connection();
  const cookieStore = await cookies();

  return createServerClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component, which can't write cookies.
          // Safe to ignore: proxy.ts refreshes the session on admin routes.
        }
      },
    },
  });
}
