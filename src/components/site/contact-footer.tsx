"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpIcon, ArrowUpRightIcon, CheckIcon, CopyIcon, MailIcon, MessageCircleIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sticker } from "./sticker";
import styles from "./contact-footer.module.scss";

export interface SocialLink {
  label: string;
  url: string;
}

const TOPICS = ["Website or Web App", "Internal Dashboard", "AI & Data Feature"] as const;
type TopicOption = (typeof TOPICS)[number];

const DEFAULT_SOCIALS: SocialLink[] = [{ label: "GitHub", url: "https://github.com/JustDannn" }];

function buildPrimaryCta({
  name,
  topic,
  whatsappNumber,
  email,
  fallbackUrl,
}: {
  name: string;
  topic: TopicOption;
  whatsappNumber: string | null;
  email: string | null;
  fallbackUrl: string;
}) {
  const message = `Hi ${name}! I'd like to discuss a ${topic.toLowerCase()} project.`;

  if (whatsappNumber) {
    return {
      href: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
      external: true,
      label: "Chat on WhatsApp",
      kind: "whatsapp" as const,
      cursorLabel: "WHATSAPP",
    };
  }

  if (email) {
    return {
      href: `mailto:${email}?subject=${encodeURIComponent(`${topic} project inquiry`)}&body=${encodeURIComponent(message)}`,
      external: false,
      label: "Send an email",
      kind: "email" as const,
      cursorLabel: "EMAIL",
    };
  }

  return {
    href: fallbackUrl,
    external: true,
    label: "Reach out on GitHub",
    kind: "social" as const,
    cursorLabel: "GITHUB",
  };
}

export function ContactSection({
  name,
  location,
  availability,
  whatsappNumber,
  email,
  socials,
}: {
  name: string;
  location: string | null;
  availability: string | null;
  whatsappNumber: string | null;
  email: string | null;
  socials: SocialLink[];
}) {
  const [topic, setTopic] = useState<TopicOption>("Website or Web App");
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const socialList = socials.length > 0 ? socials : DEFAULT_SOCIALS;
  const primary = buildPrimaryCta({
    name,
    topic,
    whatsappNumber,
    email,
    fallbackUrl: socialList[0]?.url || DEFAULT_SOCIALS[0].url,
  });

  const handleCopyEmail = async () => {
    if (!email || typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be denied cleanly in restricted contexts.
    }
  };

  return (
    <section
      id="contact"
      data-cursor-theme="dark"
      className={cn(styles.contactSection, "pt-20 pb-16 sm:pt-28 sm:pb-24")}
    >
      <div className="relative mx-auto max-w-[90rem] px-5 sm:px-10 lg:px-16 xl:px-24">
        <Sticker
          src="/stickers/bulb.svg"
          width={205}
          height={205}
          tilt={-8}
          swing={8}
          offbeat
          className="top-4 right-10 hidden w-24 sm:block lg:right-20 lg:w-32"
        />

        <div className="max-w-4xl pr-0 sm:pr-28 lg:pr-40">
          <h2 className="font-display text-[clamp(2.8rem,9vw,7.4rem)] leading-[0.88] text-paper uppercase">
            Got something to <span className="text-bulb">build?</span>
          </h2>

          <p className="mt-5 max-w-[46ch] text-pretty text-base leading-relaxed text-paper/75 sm:text-lg">
            Tell me what you&rsquo;re shipping — pick a topic below or message me directly.
          </p>
        </div>

        {/* 3 Minimal Quick-Topic Starters */}
        <div
          role="group"
          aria-label="Choose a project topic"
          className="mt-8 flex flex-wrap items-center gap-2.5"
        >
          {TOPICS.map((item) => {
            const active = topic === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setTopic(item)}
                data-topic-starter
                data-cursor="cta"
                data-cursor-label={item}
                data-cursor-accent="bulb"
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  active ? "bg-bulb text-ink" : "bg-paper/10 text-paper hover:bg-paper/20",
                )}
              >
                {item}
              </button>
            );
          })}
        </div>

        {/* Primary CTA + Secondary Email + Meta */}
        <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-center gap-3.5">
            <a
              href={primary.href}
              target={primary.external ? "_blank" : undefined}
              rel={primary.external ? "noopener noreferrer" : undefined}
              data-contact-primary
              data-cursor="cta"
              data-cursor-label={primary.cursorLabel}
              data-cursor-accent="dino"
              className="inline-flex h-14 items-center gap-3 rounded-full bg-dino px-7 font-display text-xl tracking-wide text-paper uppercase transition-transform hover:-rotate-2"
            >
              {primary.kind === "email" ? (
                <MailIcon className="size-5" aria-hidden />
              ) : (
                <MessageCircleIcon className="size-5" aria-hidden />
              )}
              {primary.label}
              <ArrowUpRightIcon className="size-5" aria-hidden />
            </a>

            {email && primary.kind !== "email" && (
              <div className="inline-flex flex-wrap items-center gap-2">
                <a
                  href={`mailto:${email}?subject=${encodeURIComponent(`${topic} project inquiry`)}`}
                  data-cursor="cta"
                  data-cursor-label="EMAIL"
                  data-cursor-accent="bulb"
                  className="inline-flex h-14 items-center gap-2.5 rounded-full bg-paper px-6 text-sm font-medium text-ink transition-colors hover:bg-bulb sm:text-base"
                >
                  <MailIcon className="size-4 shrink-0" aria-hidden />
                  <span>{email}</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  data-cursor="cta"
                  data-cursor-label={copied ? "COPIED" : "COPY"}
                  data-cursor-accent="sky"
                  className="inline-flex h-14 items-center gap-2 rounded-full bg-paper/10 px-4 text-sm font-medium text-paper transition-colors hover:bg-paper/20"
                >
                  {copied ? <CheckIcon className="size-4 text-dino" aria-hidden /> : <CopyIcon className="size-4" aria-hidden />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
            )}
          </div>

          <div className="space-y-1 text-sm text-paper/70 lg:text-right">
            <p className="text-paper">{location?.trim() || "Surabaya, Indonesia"}</p>
            <p>{availability?.trim() || "Usually replies within a few hours"}</p>
          </div>
        </div>

        {/* Social Links */}
        <div className="mt-14 flex flex-wrap items-center gap-3">
          {socialList.map((social) => (
            <a
              key={`${social.label}-${social.url}`}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="cta"
              data-cursor-label={social.label}
              data-cursor-accent="sky"
              className="inline-flex items-center gap-2 rounded-full bg-paper/10 px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-paper hover:text-ink"
            >
              <span>{social.label}</span>
              <ArrowUpRightIcon className="size-4" aria-hidden />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SiteFooter({ name, location }: { name: string; location: string | null }) {
  return (
    <footer data-cursor-theme="dark" className={cn(styles.footer, "py-8")}>
      <div className="mx-auto flex max-w-[90rem] flex-col gap-4 px-5 text-xs text-paper/65 sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:text-sm lg:px-16 xl:px-24">
        <p>
          &copy; 2026 {name} &middot; {location?.trim() || "Surabaya, Indonesia"}
        </p>

        <p>
          Stickers by{" "}
          <a
            href="https://www.streamlinehq.com"
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="cta"
            data-cursor-label="STREAMLINE"
            data-cursor-accent="violet"
            className="text-paper underline underline-offset-4 transition-colors hover:text-bulb"
          >
            Streamline
          </a>
        </p>

        <a
          href="#top"
          data-cursor="cta"
          data-cursor-label="TOP"
          data-cursor-accent="sky"
          className="inline-flex w-fit items-center gap-1.5 text-paper transition-colors hover:text-bulb"
        >
          Back to top
          <ArrowUpIcon className="size-4" aria-hidden />
        </a>
      </div>
    </footer>
  );
}
