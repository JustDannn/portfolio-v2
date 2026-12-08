import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "./database.types";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./env";
import { isAdminClaims } from "@/lib/cms/auth-claims";

// Refreshes the Supabase session and guards /admin.
// Always return the response built in setAll, or the refreshed cookies are lost.
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
        // Cache-Control/Expires/Pragma: stops a CDN caching a signed-in response.
        Object.entries(headers).forEach(([key, value]) => supabaseResponse.headers.set(key, value));
      },
    },
  });

  // getClaims() verifies the JWT signature. Never trust getSession() on the server.
  const { data } = await supabase.auth.getClaims();
  // Only the admin counts as signed in here, so a non-admin session can't
  // loop between /admin and /admin/login.
  const signedIn = isAdminClaims(data?.claims);

  const { pathname } = request.nextUrl;
  const isLogin = pathname === "/admin/login";

  if (!signedIn && !isLogin) {
    return redirectWithCookies(request, "/admin/login", supabaseResponse);
  }
  if (signedIn && isLogin) {
    return redirectWithCookies(request, "/admin", supabaseResponse);
  }
  return supabaseResponse;
}

function redirectWithCookies(request: NextRequest, path: string, from: NextResponse) {
  const url = request.nextUrl.clone();
  url.pathname = path;
  const res = NextResponse.redirect(url);
  from.cookies.getAll().forEach((cookie) => res.cookies.set(cookie));
  for (const h of ["cache-control", "expires", "pragma"]) {
    const v = from.headers.get(h);
    if (v) res.headers.set(h, v);
  }
  return res;
}
