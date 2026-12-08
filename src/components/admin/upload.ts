"use client";

import { createClient } from "@/lib/supabase/client";
import { ACCEPTED_IMAGE_TYPES, MAX_UPLOAD_BYTES, MEDIA_BUCKET } from "@/lib/cms/constants";

// Long edge after resizing. Sharp on retina screens and far above what the
// site displays; next/image serves smaller sizes to visitors anyway.
const MAX_EDGE = 2560;
// Files already this small (and within MAX_EDGE) upload untouched.
const SKIP_BELOW_BYTES = 1.5 * 1024 * 1024;
// Refuse absurd inputs before decoding them into memory.
const MAX_INPUT_BYTES = 60 * 1024 * 1024;
// Tried in order until the result fits under MAX_UPLOAD_BYTES. The first
// step (q 0.9) is visually indistinguishable from the original for photos.
const STEPS: Array<[edge: number, quality: number]> = [
  [MAX_EDGE, 0.9],
  [MAX_EDGE, 0.82],
  [2048, 0.82],
  [1600, 0.8],
];

// The file picker also takes HEIC (iPhone photos); browsers that can decode
// it (Safari) convert it to WebP/JPEG before upload.
export const IMAGE_PICKER_ACCEPT = [...ACCEPTED_IMAGE_TYPES, "image/heic", "image/heif"].join(",");

const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

function encode(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

type Optimized = { file: File; note?: string } | { error: string };

// Resize + re-encode in the browser so big camera photos fit the 5 MB limit
// without visible quality loss.
export async function optimizeImage(file: File): Promise<Optimized> {
  if (file.size > MAX_INPUT_BYTES) return { error: `${file.name} is over ${mb(MAX_INPUT_BYTES)}.` };

  // Re-encoding a GIF would drop its animation, so it's uploaded as-is.
  if (file.type === "image/gif") {
    return file.size <= MAX_UPLOAD_BYTES ? { file } : { error: `${file.name}: GIFs must be under 5 MB.` };
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return { error: `${file.name}: this browser can't read that image. Export it as JPG or PNG.` };
  }

  try {
    const longEdge = Math.max(bitmap.width, bitmap.height);
    const uploadableAsIs = ACCEPTED_IMAGE_TYPES.includes(file.type);
    if (uploadableAsIs && longEdge <= MAX_EDGE && file.size <= SKIP_BELOW_BYTES) return { file };

    for (const [edge, quality] of STEPS) {
      const scale = Math.min(1, edge / longEdge);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) break;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      // WebP keeps transparency. Browsers that can't encode WebP return PNG,
      // so fall back to JPEG there.
      let blob = await encode(canvas, "image/webp", quality);
      if (!blob || blob.type !== "image/webp") blob = await encode(canvas, "image/jpeg", quality);
      if (!blob || blob.size > MAX_UPLOAD_BYTES) continue;

      // Not worth it: same size and no smaller output than the original.
      if (uploadableAsIs && scale === 1 && blob.size >= file.size && file.size <= MAX_UPLOAD_BYTES) return { file };

      const ext = blob.type === "image/webp" ? "webp" : "jpg";
      const name = `${file.name.replace(/\.[^.]+$/, "")}.${ext}`;
      return {
        file: new File([blob], name, { type: blob.type }),
        note: `${file.name}: ${mb(file.size)} → ${mb(blob.size)}`,
      };
    }
    return { error: `${file.name} is still over 5 MB after compressing.` };
  } finally {
    bitmap.close();
  }
}

// Compresses, then uploads straight from the browser with the admin's
// session; storage RLS only lets the admin write. Returns the bucket path.
export async function uploadImage(file: File, folder: string): Promise<{ path?: string; note?: string; error?: string }> {
  const optimized = await optimizeImage(file);
  if ("error" in optimized) return { error: optimized.error };

  const upload = optimized.file;
  if (!ACCEPTED_IMAGE_TYPES.includes(upload.type)) return { error: `${file.name}: use PNG, JPG, WebP, AVIF or GIF.` };

  const ext = upload.name.split(".").pop()?.toLowerCase() ?? "img";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await createClient()
    .storage.from(MEDIA_BUCKET)
    .upload(path, upload, { contentType: upload.type, cacheControl: "31536000", upsert: false });
  return error ? { error: error.message } : { path, note: optimized.note };
}
