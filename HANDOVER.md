# Portfolio v2 — Handover

_Written 2026-11-26. Source: a chat session where the old portfolio was reviewed and a rebuild was planned._
_§1 updated 2026-12-08 after populating real CMS data, shipping to GitHub, and deploying live to `https://nurhamdani.me`. Sections 2–6 are the original plan; where they disagree with §1, §1 wins._

## 1. Status (as of 2026-12-08)

The homepage, case-study routes, and CMS are built, **populated with real data** from GitHub (`JustDannn`), LinkedIn, and live/local project captures, and **deployed live on Vercel at `https://nurhamdani.me`**.

### Stack (done)
- Next.js **16.4.6** (App Router, Turbopack, `src/`, Cache Components), React **19.3**, TypeScript, ESLint, npm. Git repo: `https://github.com/JustDannn/portfolio-v2` (branch `main`).
- Tailwind CSS **4.3.5** through `@tailwindcss/turbopack` (the Turbopack loader; no `as` option).
- GSAP **3.15** with SplitText registered in `src/lib/gsap.ts`; Motion **14** (`src/components/providers/motion-provider.tsx`).
- SCSS modules: start each with `@use "abstracts" as *` (`src/styles/abstracts/`).
- **Two root layouts:** `src/app/(site)` (public site, `globals.css`) and `src/app/(admin)` (shadcn, `admin.css`), plus `src/app/global-not-found.tsx`. Keep shadcn's theme out of the public site.
- Next 16 differs from most training data. Read `AGENTS.md` and the docs in `node_modules/next/dist/docs/` before writing Next-specific code.

### CMS (done)
- Decided 2026-11-26: a custom shadcn/ui (Base UI) admin at `/admin`, backed by Supabase project **`portfolio-v2`** (ref `icgbcqjkvzjigtvwwoup`, Singapore, free plan). The owner wanted to edit content without touching code. They also put the §6 questions on hold to get the stack set up first.
- Tables: `site_settings` (single row: name, subline, photo `avatar_path`, WhatsApp…), `projects`, `stack_items`, `project_stack`, `experiences` (current job has `end_date = null`), `services`; public `media` bucket. Schema is in `supabase/migrations/`.
- One admin: the owner's account, identified by `app_metadata.role = 'admin'` (`src/lib/cms/auth*.ts`).
- Admin screens: settings, projects, stack, experience, services. Images are compressed client-side to WebP with a 2560px cap (`src/components/admin/upload.ts`). The signed-in screens have only been tested by the owner.
- Public pages read through the **cookieless** client `src/lib/supabase/public.ts`, so they stay static under Cache Components. Queries are in `src/lib/cms/queries.ts`. The admin uses the cookie client and `src/proxy.ts`.
- Schema changes: add a migration file in `supabase/migrations/` and apply it through the Supabase MCP (or `supabase` CLI). Then regenerate `src/lib/supabase/database.types.ts`.
- Cache Components gotchas: admin pages need a static header with the content wrapped in `<Suspense>`, and the server Supabase client calls `await connection()` first.

### Hero (done)
- Files: `src/components/site/hero.tsx`, `hero-stage.tsx`, `sticker.tsx`, `site-header.tsx`, `menu-overlay.tsx` (+ `*.module.scss`).
- Headline **"WEB DEVELOPER / with a / DATA BRAIN"** with three offer columns underneath. The page title was updated to match.
- Arch photo frame now displays the owner's cropped 4:5 portrait (`/media/profile/portrait.webp`) loaded via `site_settings.avatar_path`. `src/lib/cms/media.ts` supports both local `/media/...` paths (and absolute URLs) alongside Supabase Storage relative paths.
- Streamline stickers in `public/stickers/` (dino next to "DEVELOPER", bulb, flowers) with a stop-motion "tic-tac" wobble (`$cycle` in `sticker.module.scss`). Headline letters have a per-letter "line boil" plus a pop on hover (GSAP SplitText, screen-reader-safe). Both start only after the intro animation.
- This sets the visual language for new sections: hand-drawn and sticker-y, chaotic in motion but readable.

### Cursor (done)
- Files: `src/components/site/custom-cursor.tsx`, `src/components/site/custom-cursor.module.scss`, mounted in `src/app/(site)/layout.tsx` (fine-pointer + reduced-motion gated, native cursor hidden only via `html.has-custom-cursor`).
- Uses `motion/react` (`useMotionValue`, `useVelocity`, `useTransform`, `useSpring`, `AnimatePresence`) for a velocity-tilting precision ink nib, a speed-reactive 4-bead sticker comet trail, a morphing companion (rotating click-colored sparkle star → neo-brutalist sticker pill), a stop-motion dashed halo on `play` targets, and click ink-stamp confetti bursts.
- Upcoming sections (`#work`, `#services`, `#about`, `#contact`) can opt in via `data-cursor`, `data-cursor-label`, `data-cursor-accent`, and `data-cursor-theme="dark"`.

### Positioning (decided, overrides §3 wording)
- **Web developer first**, with data science (ML/DL/AI/data engineering) as the quality edge. Never sound cheap; "two jobs, one price" was rejected. Don't list job titles.

### Latest Work (`#work`) & Case-Study Pages (`/work/[slug]`, done)
- Files: `src/components/site/latest-work.tsx`, `latest-work.module.scss`, `src/components/site/work-detail.tsx`, `work-detail.module.scss`, `src/app/(site)/work/[slug]/page.tsx`.
- `#work` has a **Web / Data Science** toggle (`category: 'web' | 'ds'`) with distinct color schemes (Web: warm ink `#24201e` + yellow `#fbc604`; DS: midnight cobalt `#111c33` + emerald `#2fd08a`), sticky vertical scroll runway (desktop & mobile) synced with horizontal drag, minimal frameless rounded cards, scattered pop-up speech-bubble badges, and a case-file modal whose cover shows a **`See details ↗`** hover CTA linking to `/work/[slug]`.
- `/work/[slug]` uses a clean, boxy Swiss brand-guidelines showcase (`#f6f6f4`, `font-sans`, `0px` corners, 1px hairline 12-col grid) displaying category/spec table, hero cover with lightbox zoom, key metrics, `01` overview & planning (`design_process`), `02` interactive click-to-copy color palette, `03` typography specimens, `04` UI/UX gallery (`design_gallery_paths`), `05` live screens gallery (`gallery_paths`), and next-project navigation, while keeping `CustomCursor` active. Supports blank placeholder previews (`placeholder-web-*`, `placeholder-ds-*`) until CMS projects are published.
- Backend & Admin: Migration `supabase/migrations/20261207130000_project_case_study_fields.sql` adds `category`, `design_process`, `design_gallery_paths`, `color_palette`, `typography` to `projects`; `/admin/projects` form and table were updated to match.

- Checkpoint 2026-12-07: applied the owner's 19 aesthetic guardrails (documented in `.agents/rules/portfolio-v2.md`) across `#work`, `/work/[slug]`, and `#services` — reduced borders, dividers, tags/pills, italics, negative kerning, mono fonts, all-caps subtitles, code breadcrumbs, section numbers, and gradient fills, and replaced Unicode/ASCII icons with `lucide-react`.

### Services (`#services`, done)
- Files: `src/components/site/services.tsx`, `services.module.scss`, wired in `src/app/(site)/page.tsx` via `getServices()` and `getStack()`.
- Redesigned into a **natural sloped-tab manila-folder binder**: folders cascade into the dark pocket on scroll entrance (`useInView`), peek upward on hover while popping **thematic `lucide-react` icon particles** (`FolderParticles`: globe/code/rocket for Web, dashboard/chart/database for Dashboards, brain-circuit/bulb/network for AI & Data, palette/component/pen for Design Systems), and clicking any folder pulls an in-place `#fbfaf7` stationery sheet up from inside the sleeve (deliverables, optional IDR pricing & `+ Add to brief` toggle — not a modal). Below it sits the live **Project Brief** dark bar (`ASAP` / `2–4 weeks` / `Flexible` + pre-filled WhatsApp/email CTA) and a live-shuffling messy borderless **Everyday stack** (`simple-icons` brand SVGs resolved server-side via `src/lib/cms/simple-icons.ts` from `stack_items.icon` slugs + `serverExternalPackages: ["simple-icons"]`) whose pill order and tilts re-scatter deterministically on every discipline filter click (`All`, `Web`, `Data & AI`, `Design & Motion`).

### About (`#about`), Contact (`#contact`) & Footer (done)
- Files: `src/components/site/about.tsx`, `about.module.scss`, `src/components/site/contact-footer.tsx`, `contact-footer.module.scss`, wired in `src/app/(site)/page.tsx` via `getExperiences()` and `getSiteSettings()`.
- `#about`: flat warm-chalk editorial intro paired with 3 tilted interactive studio cardstock notes (`-2deg` / `1.6deg` / `-1.2deg`, springing flat on hover and `0deg` under reduced motion), location/availability/resume links, and a clean borderless Experience list with CMS + authentic defaults.
- `#contact` + `<footer>`: dark ink showcase (`data-cursor-theme="dark"`) with the Streamline bulb sticker, 3 quick-topic starters that customize the pre-filled WhatsApp/email/GitHub CTA, optional click-to-copy email, social links, and a Streamline attribution footer with smooth `Back to top` anchor.

### CMS Population (done 2026-12-08, live screenshots + LinkedIn synced)
- `site_settings`: Populated with `full_name = 'Fattah'`, bio synced from LinkedIn About + education (`Telkom University Surabaya` Data Science GPA 3.63 & `SMK Amaliah 01`), location (`Surabaya, Indonesia`), availability (`Open for freelance projects`), primary email (`daninurfatah@gmail.com`), portrait (`/media/profile/portrait.webp`), and LinkedIn (`https://www.linkedin.com/in/daninurfatah`), GitHub (`https://github.com/JustDannn`), and secondary email (`daninrfth@gmail.com`) links. `whatsapp` and `resume_url` remain `null` until provided.
- `stack_items`: 30 verified items with `simple-icons` slugs (including `MySQL`, `Prisma`, `Stripe`, `Kotlin`, `Scikit-Learn`, and `PHP`).
- `projects` + `project_stack`: 14 published real projects (**8 `web`**: LogBoard, SIT-POTIK live at `https://pojokstatistik-sby.telkomuniversity.ac.id`, TMD 2026 QR Tenant Voting, Midnight Masquerade Photobooth, Capability Deck, Zanify, Orion IT Helpdesk, My Academic Hub; **6 `ds`**: SIGAP Saluran YOLOv11, Peatland Fire Spread LISA × CA, Hyperbolic Market Risk, ARIMAX-NN Bali Tourism, Sinking Paradise Pacific DataViz, Hourly Carbon Intensity Hybrid Forecasting) + 1 draft (`amaliah-learning-integrated`, `published = false` until Clerk keys are provided to capture its live UI). Every published project has a cache-busted `live-cover.webp` and **4–6 real screenshots/outputs** (`live-1..6.webp`) in `gallery_paths`.
- Live/local capture notes: POTIK (`pojokstatistik-sby.telkomuniversity.ac.id`), LogBoard, TMD 2026, Capability Deck, `Student-Dashboard`, `it-helpdesk`, `PhotoboothWelpart26`, `PacificDataViz`, and `Zanify` were all captured directly from running instances; `CarbonIntensityResearch`, `Sigap_Saluran_YOLOV11`, `FireSpread`, `arimax-nn`, and `hyperbolic-market-risk` use real figures/plots from their code & CSVs. Cloned repos reside in `../` alongside `portfolio-v2`.
- `services`: 4 published service packages (`price_from = null` until owner sets IDR pricing).
- `experiences`: 8 published roles synced directly from the owner's logged-in LinkedIn profile.

### Deployment (done 2026-12-08)
- GitHub repo: `https://github.com/JustDannn/portfolio-v2` (public, branch `main`).
- Vercel project: `justdannns-projects/portfolio-v2` (`NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` configured as Config vars across Production, Preview, and Development; production alias `https://portfolio-v2-justdannns-projects.vercel.app` / `https://portfolio-v2-xi-lime-66.vercel.app`).
- Custom domain: `https://nurhamdani.me` attached and verified (`www.nurhamdani.me` → 308 redirect to `nurhamdani.me`, reassigned from `my-portfolio`; TLS certificates issued and verified cleanly with Namecheap DNS).
- Tooling & ignores: updated `.gitignore` and added `.vercelignore` to exclude `.env.local`, `.playwright-mcp/`, `.remember/`, `.agents/`, and `.claude/`. Updated `eslint.config.mjs` `globalIgnores` to ignore `.agents/**` and `.remember/**`, so root `npm run lint` passes with 0 errors.
- Note: `vercel git connect` reported missing GitHub repository access — enable Git auto-deploy from Vercel Dashboard (`Project Settings -> Git`) if automatic deploys on push are wanted.

### Next
1. Owner to review and optionally fill in **WhatsApp number**, **resume URL**, and **IDR starting prices** (`/admin/settings`, `/admin/services`).
2. Supply Clerk dev keys (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY`) if you want live screenshots captured for `Amaliah Learning Integrated` and published from draft.
3. Confirm whether private repo case studies (`LogBoard`, `SIT-POTIK`, `FireSpread`) should stay public on the portfolio or have any metrics/screens adjusted.
4. Connect `JustDannn/portfolio-v2` under Vercel Dashboard `Project Settings -> Git` (optional, for auto-deploy on git push) and configure `nurhamdani.me` Supabase Auth redirect URLs if signing into `https://nurhamdani.me/admin` remotely.

### Working with the owner
- They prefer "just go" and iterate visually from screenshots. They write in a mix of Indonesian and English.
- Their dev server usually runs on **:3000**. Don't start a second one; reuse it.
- Check every visual change with screenshots at desktop and phone widths (playwright skill), and run `npm run lint` and `npx tsc --noEmit`, plus `npm run build` for bigger changes, before calling it done.

## 2. Why rebuild: what's wrong with the old site

Old site: **https://nurhamdani.me**. Source is the sibling folder `../my-portfolio` (Next 16.1, Tailwind 4, motion, lenis). It's probably hosted on Vercel; the repo homepage is `my-portfolio-justdannns-projects.vercel.app`, and that repo's `CNAME` says `justdannn.com`.

The design was OK. The problems are the content:

1. **All 4 projects are template filler** ("AI-Powered Analytics Dashboard", "NLP Sentiment Engine", etc.). None of them are the owner's real work.
2. **Placeholder text left visible:** hex codes like `#4F46E5` appear on the project cards.
3. **Broken contact links:** GitHub, LinkedIn and Twitter go to the bare homepages, and "Say Hello" mails `hello@justdann.dev`, a different domain that probably doesn't exist.
4. **Three names:** the domain says *nurhamdani*, the logo says *justdann* and the hero says *Fattah*.
5. **~12,000px tall** for very little content, because of scroll-jacking. Cards overlap and text fades until it's unreadable.
6. **A list of skills, not an offer.** "Data Science / UI/UX / Web Dev / Data Viz" never says who the owner helps or what the client gets.

## 3. Goal and positioning

**Main goal: get paid freelance work.** The owner is a student at Telkom University Surabaya, needs income, and is also thinking about making coding videos.

The owner worries that "I have too many skills, so clients will be confused." The fix is to **sell outcomes, not skills.** Web and data skills share one story:

> **I build web tools that turn messy data into something people can use.**
> e.g. *"I build dashboards and web systems for small teams, so you can stop managing everything in spreadsheets."*

Target clients:
- **Student orgs** (BEM, HIMA, event committees): voting systems, event photobooths, registration tools
- **Small businesses (UMKM)**: dashboards, internal tools, data cleanup
- Later, international clients through Upwork, Fiverr or Contra

Sell **packages**, e.g. "Sistem Voting Organisasi, mulai Rp X". The owner has to set the prices.

## 4. Design direction

The owner wants it **flashy, creative, and full of color, to show how free they are.** No final pick yet. These are the candidates:

1. **Neo-brutalist candy shop:** thick black outlines, hard shadows, clashing saturated colors (hot pink, acid green, electric blue, yellow), rotated cards you can drag like stickers, chunky type that wiggles on hover. Reference: Gumroad's brand.
2. **Living data art:** generative canvas hero with colorful particles that form the owner's name and then break apart into a chart. Bursts of color between sections.
3. **Desktop OS playground:** a fake desktop where each project is an "app" in a draggable window (`Vote.exe`, `Photobooth.app`). Reference: poolsuite.net.
4. **Neon batik:** generative batik-style patterns drawn in neon colors that morph slowly in the background. Mixes Indonesian identity with data and code.

**Recommendation from the session:** #1 as the base, with #4 as the animated background. **Confirm with the owner before building.** The brainstorming skill is the right first step.

Earlier calmer ideas, kept for reference: a "spreadsheet → system" hero (a messy grid that rebuilds into a dashboard on scroll) and "case-file" project write-ups (Problem → What I built → Result). The case-file format is still a good fit for the project detail sections inside a flashy shell.

### Rules for keeping the flashy design usable
- Keep the chaos in the hero, transitions and interactions. **Project details, prices and the contact CTA must stay easy to read.**
- A client must find the contact button within 5 seconds.
- **The main CTA is WhatsApp**, because Indonesian clients prefer it over email. Email is secondary.
- The site must load fast on a **mid-range Android phone**. Respect `prefers-reduced-motion`.
- **Use one name everywhere.** The owner hasn't chosen it yet.
- Bilingual ID/EN, or Indonesian first for local clients. Not decided yet.

## 5. Real projects to show (from GitHub `JustDannn` + local notes)

| Project | What it is | Link / notes |
|---|---|---|
| **vote-tenant (TMD 2026 TUKS)** | QR-based tenant voting for The Market Day 2026: 52 tenants, Apps Script backend, Netlify | https://vote-tenant-tmd2026-tus.netlify.app. Fork of Fakhri17/vote-tenant, so credit the upstream |
| **PhotoboothWelpart26** | Event photobooth web app for the HIMASDATA Welpart event, guest download page via Apps Script, QRIS donation pop-up | Ran at a live event, a good "real client" story |
| **LogisticDashboardMonitoring** | Logistics ticket dashboard (TypeScript) | Private repo. Ask before showing; use anonymized screenshots |
| **SIT-POTIK** | TypeScript web app | https://sit-potik.vercel.app. Private repo |
| **SSC helpdesk work** | Laravel + Inertia Vue service desk at ssc.telu-sby.id (privileges, logistics unit fixes) | Institutional system. Ask what may be shown |
| **Sigap_Saluran_YOLOV11** | YOLOv11 computer-vision project (drainage channels) | Data science / CV showcase |
| **FireSpread** | Peatland fire-spread research: LISA × Wang Zhengfei cellular automaton, Kalimantan | Private repo. Research piece targeting ICoICT 2027 |
| **PacificDataViz** | Data visualization site | https://pacific-data-viz.vercel.app |
| **Capability-deck** | Web deck | https://capability-deck-pi.vercel.app |
| **Zanify** | Music player (with Zahid Ridwan) | https://zanify.vercel.app |
| **U-Snap, TrashU** | Kotlin Android apps | TrashU is private |
| **DDD-systems** | Driver drowsiness detection | Python |
| Notebooks | MLRProj, IDx, jirbanjir, hyperbolic-market-risk, NLP_DSIxTUS, BookDetector… | Possible "more work" section |

GitHub activity (as of 2026-11-26): 279 contributions in the past year, 119 commits, 24 repos.

**Pick 4–6 for the main showcase.** Lead with the ones that match the offer: the voting system, the photobooth and the dashboards. Each one needs a screenshot, a one-line problem → result statement, real numbers where possible (52 tenants, 184 tickets…) and a live link.

### Reusable assets in `../my-portfolio/public`
- `hero profile.png`: the owner's photo
- `Dinosour--Streamline-Fun-Stickers.svg`, `Light-Bulb--Streamline-Fun-Stickers.svg`, `Stickers V25/V44/V45.svg`: sticker art that fits the neo-brutalist sticker idea. **Check the Streamline license and attribution before reusing.**

## 6. Questions to ask the owner before building

1. Which **name** goes on the site: Fattah, Dani, justdann or nurhamdani?
2. Which **domain**: nurhamdani.me, or justdannn.com from the old CNAME? Which **host**, probably Vercel?
3. **WhatsApp number** and a contact email that actually works.
4. **Packages and starting prices.**
5. **Testimonials:** quotes from HIMASDATA or the TMD committee.
6. Which **design direction** (section 4)?
7. **Language:** ID, EN or both?
8. Which private or client projects may be shown, and how?
9. Real LinkedIn, Twitter/X and other profile URLs.

## 7. Skills in `.agents/skills/`

The real folders are in `.agents/skills/`, which Antigravity reads. `.claude/skills/` holds symlinks to them, so both agents share one copy.

| Skill | Use it for |
|---|---|
| `shadcn` | Adding/fixing shadcn components in the admin (`components.json`, Base UI) |
| `migrate-radix-to-base` | Converting any Radix-based shadcn snippet to Base UI |
| `brainstorming` | Settling the design direction and content with the owner **before** any build |
| `hallmark` | Design pass for new pages that look designed, not generated |
| `frontend-design` | Choosing a distinctive aesthetic direction, type and color |
| `playwright` | Screenshotting the dev server at desktop and phone widths to check the result. Uses the global venv at `~/.claude/skills/playwright/.venv` |
| `verification-before-completion` | Proving it builds, renders and works before claiming it's done |

The ARS research skills, the Artifact tool and the Chrome DevTools MCP are also available globally. The DevTools MCP was used to inspect the old site.

## 8. Side notes from the session

- **Freelance platforms:** Projects.co.id, Sribulancer and Fastwork.id locally; Upwork, Fiverr and Contra globally. The best leads are probably the owner's own network: the orgs they already built for.
- **YouTube:** the Partner Program needs 1k subs + 4k watch hours. Indonesian RPM is low, so videos are mainly marketing that brings in freelance clients. Filming the portfolio build is a natural first video.
- **GitHub MCP** fails with "Authorization header is badly formatted" because `GITHUB_PERSONAL_ACCESS_TOKEN` isn't set. The fix is `export GITHUB_PERSONAL_ACCESS_TOKEN="$(gh auth token 2>/dev/null)"` in `~/.zshrc`. The owner declined the fix for now; `gh` CLI works.
