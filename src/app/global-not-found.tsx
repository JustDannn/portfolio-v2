import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Not found",
};

// Placeholder 404 until the public site design exists.
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="grid min-h-dvh place-items-center p-6 text-center">
        <main className="flex flex-col items-center gap-4">
          <h1 className="text-4xl font-bold">404</h1>
          <p>This page doesn&apos;t exist.</p>
          <Link href="/" className="underline underline-offset-4">
            Back home
          </Link>
        </main>
      </body>
    </html>
  );
}
