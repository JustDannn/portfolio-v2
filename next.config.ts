import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["simple-icons"],
  images: {
    // Images uploaded through the CMS live in Supabase Storage.
    remotePatterns: process.env.NEXT_PUBLIC_SUPABASE_URL
      ? [new URL(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/**`)]
      : [],
  },
  experimental: {
    // Two root layouts ((site) and (admin)) means no single layout for a 404,
    // so unmatched URLs use src/app/global-not-found.tsx.
    globalNotFound: true,
  },
  // Lets any .scss file write `@use "abstracts" as *;`
  sassOptions: {
    loadPaths: [path.join(process.cwd(), "src/styles")],
  },
  turbopack: {
    rules: {
      // Tailwind v4 runs on plain .css only. .scss files go through Next's
      // built-in Sass and never see Tailwind (Tailwind doesn't support Sass).
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default nextConfig;
