"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { MenuIcon, MessageCircleIcon } from "lucide-react";
import { MenuOverlay } from "./menu-overlay";

// Name top-left (scrolls away); WhatsApp + Menu pills stay fixed top-right
// so contact is always one tap away.
export function SiteHeader({
  name,
  availability,
  whatsappHref,
  email,
  homeHref = "#top",
}: {
  name: string;
  availability: string | null;
  whatsappHref: string | null;
  email: string | null;
  homeHref?: string;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <header>
      <Link
        href={homeHref}
        data-cursor="cta"
        data-cursor-label={homeHref === "/" ? "HOME" : "TOP"}
        data-cursor-accent="sky"
        className="absolute top-6 left-5 z-30 flex items-center gap-3 sm:top-8 sm:left-10 lg:left-16 xl:left-24"
      >
        <span className={`size-3 rounded-full ${availability ? "bg-dino" : "bg-ink"}`} aria-hidden />
        <span className="font-display text-lg tracking-wide uppercase">{name}</span>
        {availability && <span className="hidden text-sm text-ink-soft md:inline">{availability}</span>}
      </Link>
      <div className="fixed top-4 right-4 z-40 flex gap-2 sm:top-6 sm:right-6">
        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            data-cursor="cta"
            data-cursor-label="SAY HI!"
            data-cursor-accent="dino"
            className="flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 font-display text-lg tracking-wide uppercase transition-colors hover:bg-dino hover:text-paper sm:px-5"
          >
            <MessageCircleIcon className="size-5" aria-hidden />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
        )}
        <button
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(true)}
          data-cursor="cta"
          data-cursor-label="MENU"
          data-cursor-accent="violet"
          className="flex h-12 items-center gap-3 rounded-full bg-ink px-6 font-display text-lg tracking-wide text-paper uppercase transition-transform hover:-rotate-2"
        >
          Menu
          <MenuIcon className="size-5" aria-hidden />
        </button>
      </div>
      <MenuOverlay open={open} onClose={close} whatsappHref={whatsappHref} email={email} />
    </header>
  );
}
