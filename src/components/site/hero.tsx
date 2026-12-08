import Image from "next/image";
import { ArrowRightIcon } from "lucide-react";
import styles from "./hero.module.scss";
import { HeroStage } from "./hero-stage";
import { Sticker } from "./sticker";

// Web development first; data science (ML, AI, data engineering) is what
// makes the web work better. Framed as quality, never as "two jobs for one
// price".
const offers = [
  {
    title: "Websites & web apps",
    body: "Fast, reliable and easy to use, from landing pages to full systems. 52 tenants voted by QR code on one I built for The Market Day 2026.",
    accent: "bg-cobalt",
    accentKey: "cobalt",
    cursorLabel: "BUILD",
  },
  {
    title: "Tools for your team",
    body: "Dashboards, admin panels and internal apps that replace the spreadsheet-and-WhatsApp routine.",
    accent: "bg-violet",
    accentKey: "violet",
    cursorLabel: "SYSTEMS",
  },
  {
    title: "When it needs to be smart",
    body: "AI features, machine learning and data pipelines, designed into the app from day one so they work with it, not around it.",
    accent: "bg-dino",
    accentKey: "dino",
    cursorLabel: "AI + DATA",
  },
];

function Line({ children, className, boil }: { children: React.ReactNode; className?: string; boil?: boolean }) {
  return (
    <span className={styles.line}>
      <span
        data-intro="line"
        data-boil={boil || undefined}
        data-cursor={boil ? "play" : undefined}
        data-cursor-label={boil ? "POP!" : undefined}
        data-cursor-accent={boil ? "violet" : undefined}
        className={`${styles.lineInner} ${boil ? "w-fit" : ""} ${className ?? ""}`}
      >
        {children}
      </span>
    </span>
  );
}

export function Hero({ name, subline, portraitSrc }: { name: string; subline: string; portraitSrc: string | null }) {
  return (
    <HeroStage className="relative overflow-x-clip">
      <div className="mx-auto grid max-w-[90rem] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
        {/* Copy */}
        <div className="relative z-10 order-2 px-5 pt-10 pb-14 sm:px-10 lg:order-1 lg:pt-44 lg:pb-16 lg:pl-16 xl:pl-24">
          <Sticker src="/stickers/flower-violet.svg" width={45} height={44} tilt={-8} swing={16} className="top-0 left-[22%] size-9 lg:top-24 lg:size-11" />
          <Sticker src="/stickers/flower-sky.svg" width={45} height={44} tilt={12} swing={16} offbeat className="top-[24%] -left-1 hidden size-9 sm:block lg:top-[34%] lg:left-4 lg:size-10" />

          <h1 className="relative font-display text-[clamp(3.4rem,6.6vw,6.4rem)] leading-[0.92] tracking-[-0.005em] uppercase">
            {/* Screen readers get the plain sentence; the visual lines are split
                into letters for the animation. */}
            <span className="sr-only">hey i&rsquo;m {name}, a web developer with a data brain.</span>
            <span aria-hidden="true" className="block">
              <Line className="mb-2 font-serif text-[clamp(1.6rem,2.5vw,2.25rem)] leading-tight tracking-normal normal-case">
                hey i&rsquo;m {name}
              </Line>
              <Line boil className="whitespace-nowrap">
                Web developer
              </Line>
              <Line boil className="font-serif font-normal tracking-[-0.02em] normal-case italic">
                with a
              </Line>
              <Line boil>Data brain</Line>
            </span>
            <Sticker src="/stickers/dino.svg" width={154} height={154} tilt={0} swing={5} className="bottom-[2%] left-[74%] w-[clamp(4.75rem,10vw,9rem)] sm:left-[67%]" />
            <Sticker src="/stickers/flower-violet-2.svg" width={45} height={44} tilt={20} swing={16} offbeat className="bottom-[66%] left-[89%] hidden size-10 sm:block" />
          </h1>

          <p data-intro="fade" className="mt-6 max-w-[31ch] font-serif text-pretty text-[clamp(1.25rem,1.9vw,1.75rem)] leading-snug text-ink">
            {subline}
          </p>

          <div data-intro="fade" className="relative mt-8 flex items-center gap-6">
            <a
              href="#work"
              data-cursor="cta"
              data-cursor-label="SEE WORK"
              data-cursor-accent="bulb"
              className="group inline-flex h-14 items-center gap-4 rounded-full bg-ink pr-2 pl-7 font-display text-xl tracking-wide text-paper uppercase"
            >
              Explore my work
              <span className="grid size-10 place-items-center rounded-full bg-paper text-ink transition-transform group-hover:rotate-[-35deg]">
                <ArrowRightIcon className="size-5" aria-hidden />
              </span>
            </a>
          </div>
          <Sticker src="/stickers/bulb.svg" width={205} height={205} tilt={8} swing={9} offbeat className="right-2 bottom-4 w-[clamp(5rem,8vw,7.5rem)] sm:right-[12%] lg:right-[10%] lg:bottom-[6%]" />
        </div>

        {/* Portrait */}
        <div className="relative order-1 px-5 sm:px-10 lg:order-2 lg:pr-0 lg:pl-0">
          <div
            data-intro="arch"
            data-cursor="portrait"
            data-cursor-label="HEY!"
            data-cursor-accent="sky"
            className={`${styles.arch} relative mx-auto mt-20 aspect-[4/5] max-h-[62svh] w-full max-w-md overflow-hidden bg-paper-deep sm:mt-24 lg:mt-0 lg:max-h-none lg:max-w-none lg:w-[92%]`}
          >
            {/* Photo comes from the CMS (Site settings → Photo); empty frame until then. */}
            {portraitSrc && (
              <Image
                src={portraitSrc}
                alt={`Portrait of ${name}`}
                fill
                preload
                sizes="(min-width: 1024px) 42vw, (min-width: 640px) 28rem, 100vw"
                className="object-cover object-top"
              />
            )}
          </div>
        </div>
      </div>

      {/* What I do */}
      <div className="mx-auto max-w-[90rem] px-5 pb-20 sm:px-10 lg:px-16 xl:px-24">
        <h2 className="sr-only">What I build</h2>
        <ul className="grid gap-10 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-ink/50">
          {offers.map((offer) => (
            <li
              key={offer.title}
              data-intro="fade"
              data-cursor="card"
              data-cursor-label={offer.cursorLabel}
              data-cursor-accent={offer.accentKey}
              className="flex flex-col items-center gap-3 text-center sm:px-6 lg:px-10"
            >
              <h3 className="flex flex-col items-center gap-2 text-xl font-semibold">
                {offer.title}
                <span className={`h-1.5 w-10 rounded-full ${offer.accent}`} aria-hidden />
              </h3>
              <p className="max-w-[32ch] text-[0.95rem] leading-relaxed text-ink-soft">{offer.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </HeroStage>
  );
}
