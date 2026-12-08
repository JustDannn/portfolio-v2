import { SUPABASE_URL } from "@/lib/supabase/env";
import { MEDIA_BUCKET } from "./constants";

// Public URL for a file in the media bucket (bucket is public-read),
// or pass-through for local /media/... paths and absolute URLs.
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("/") || path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${SUPABASE_URL}/storage/v1/object/public/${MEDIA_BUCKET}/${encoded}`;
}
