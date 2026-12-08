"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MessageCircleIcon, XIcon } from "lucide-react";

const noop = () => () => {};
// false on the server and during hydration, true once mounted in the browser.
const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

const links = [
  { href: "/#work", label: "Work", color: "bg-bulb", accent: "bulb" },
  { href: "/#services", label: "Services", color: "bg-dino", accent: "dino" },
  { href: "/#about", label: "About", color: "bg-blush", accent: "blush" },
  { href: "/#contact", label: "Contact", color: "bg-sky", accent: "sky" },
];

export function MenuOverlay({
  open,
  onClose,
  whatsappHref,
  email,
}: {
  open: boolean;
  onClose: () => void;
  whatsappHref: string | null;
  email: string | null;
}) {
  const pathname = usePathname();
  const mounted = useMounted();
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const hashIdx = href.indexOf("#");
    const id = hashIdx >= 0 ? href.slice(hashIdx + 1) : "";
    if (pathname === "/" && id) {
      e.preventDefault();
      onClose();
      window.history.pushState(null, "", href);
      // Wait for MenuOverlay's effect cleanup to restore overflow/inert before scrolling.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const target = document.getElementById(id);
          if (!target) return;
          const top = target.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
        });
      });
      return;
    }
    onClose();
  };

  // Esc closes, the page behind can't scroll or be reached by keyboard or
  // screen reader (inert), and focus starts on Close.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const background = Array.from(document.body.children).filter(
      (el) => el.id !== "site-menu-root" && el.id !== "site-cursor-root" && !el.hasAttribute("inert"),
    );
    // Remember what opened the menu (the Menu button) to return focus there.
    const opener = document.activeElement as HTMLElement | null;
    background.forEach((el) => el.setAttribute("inert", ""));
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      root.style.overflow = prev;
      background.forEach((el) => el.removeAttribute("inert"));
      // After un-inerting, or the focus call is ignored.
      opener?.focus();
    };
  }, [open, onClose]);

  const duration = reduce ? 0 : 0.55;

  // Rendered at the end of <body> so everything else can be made inert.
  if (!mounted) return null;
  return createPortal(
    <div id="site-menu-root">
    <AnimatePresence>
      {open && (
        <motion.div
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          data-cursor-theme="dark"
          className="fixed inset-0 z-50 flex flex-col bg-ink px-4 pt-4 pb-8 text-paper sm:px-6 sm:pt-6"
          initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)", transition: { duration, ease: [0.76, 0, 0.24, 1] } }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)", transition: { duration: duration * 0.8, ease: [0.76, 0, 0.24, 1] } }}
        >
          <div className="flex justify-end">
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              data-cursor="cta"
              data-cursor-label="CLOSE"
              data-cursor-accent="blush"
              className="flex h-12 items-center gap-3 rounded-full bg-paper px-6 font-display text-lg tracking-wide text-ink uppercase"
            >
              Close
              <XIcon className="size-5" aria-hidden />
            </button>
          </div>
          <nav aria-label="Main" className="flex flex-1 items-center px-1 sm:px-4 lg:px-10">
            <ul className="flex flex-col gap-1">
              {links.map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: reduce ? 0 : 0.25 + i * 0.06, duration: 0.5 } }}
                >
                  <Link
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href)}
                    data-cursor="cta"
                    data-cursor-label={link.label}
                    data-cursor-accent={link.accent}
                    className="group flex items-center gap-4 font-display text-[clamp(3.5rem,12vw,8rem)] leading-none uppercase"
                  >
                    <span className={`size-4 rounded-full ${link.color} transition-transform group-hover:scale-150 sm:size-6`} aria-hidden />
                    <span className="transition-transform duration-300 group-hover:translate-x-3">{link.label}</span>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 px-1 text-paper/80 sm:px-4 lg:px-10">
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="cta"
                data-cursor-label="SAY HI!"
                data-cursor-accent="dino"
                className="flex items-center gap-2 underline-offset-4 hover:underline"
              >
                <MessageCircleIcon className="size-4" aria-hidden />
                Chat on WhatsApp
              </a>
            )}
            {email && (
              <a
                href={`mailto:${email}`}
                data-cursor="cta"
                data-cursor-label="EMAIL"
                data-cursor-accent="bulb"
                className="underline-offset-4 hover:underline"
              >
                {email}
              </a>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
    </div>,
    document.body,
  );
}
