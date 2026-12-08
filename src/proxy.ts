import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

// Only the admin needs a session. The public site never runs the proxy,
// so its pages stay static and cacheable.
export const config = {
  matcher: ["/admin/:path*"],
};
