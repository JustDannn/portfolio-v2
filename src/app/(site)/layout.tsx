import type { Metadata } from "next";
import { Anton, Geist, Playfair_Display } from "next/font/google";
import { MotionProvider } from "@/components/providers/motion-provider";
import { CustomCursor } from "@/components/site/custom-cursor";
import "../globals.css";

const anton = Anton({ variable: "--font-anton", weight: "400", subsets: ["latin"] });
const playfair = Playfair_Display({ variable: "--font-playfair", style: ["normal", "italic"], subsets: ["latin"] });
const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Fattah · Web developer with a data brain",
  description:
    "I build fast, reliable websites and web apps. When a product needs AI or machine learning, I design it in from the start instead of bolting it on later.",
};

// Runs before first paint. Hides intro-animated elements only when the
// visitor allows motion; the timeout un-hides everything if JS never runs.
const introScript = `(()=>{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){var d=document.documentElement;d.classList.add('anim');setTimeout(function(){d.classList.remove('anim')},4000)}})()`;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${anton.variable} ${playfair.variable} ${geist.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body className="min-h-dvh">
        <MotionProvider>
          {children}
          <CustomCursor />
        </MotionProvider>
      </body>
    </html>
  );
}
