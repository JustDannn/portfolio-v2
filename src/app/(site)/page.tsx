import { AboutSection, type ExperienceItem } from "@/components/site/about";
import { ContactSection, SiteFooter, type SocialLink } from "@/components/site/contact-footer";
import { Hero } from "@/components/site/hero";
import { LatestWork, type WorkCardItem } from "@/components/site/latest-work";
import { ServicesSection, type ServiceItem, type StackPillItem } from "@/components/site/services";
import { SiteHeader } from "@/components/site/site-header";
import { mediaUrl } from "@/lib/cms/media";
import { getExperiences, getProjects, getServices, getSiteSettings, getStack } from "@/lib/cms/queries";
import { resolveSimpleIcon } from "@/lib/cms/simple-icons";

const DEFAULT_STACK_SEEDS = [
  { id: "st-next", name: "Next.js", category: "framework", icon: "nextdotjs", url: null },
  { id: "st-react", name: "React", category: "framework", icon: "react", url: null },
  { id: "st-ts", name: "TypeScript", category: "language", icon: "typescript", url: null },
  { id: "st-laravel", name: "Laravel", category: "framework", icon: "laravel", url: null },
  { id: "st-tailwind", name: "Tailwind CSS", category: "design", icon: "tailwindcss", url: null },
  { id: "st-supabase", name: "Supabase / SQL", category: "database", icon: "supabase", url: null },
  { id: "st-python", name: "Python", category: "data", icon: "python", url: null },
  { id: "st-torch", name: "PyTorch & YOLO", category: "data", icon: "pytorch", url: null },
  { id: "st-pandas", name: "Pandas & SciPy", category: "data", icon: "pandas", url: null },
  { id: "st-figma", name: "Figma", category: "design", icon: "figma", url: null },
  { id: "st-motion", name: "Motion", category: "design", icon: "framer", url: null },
  { id: "st-gsap", name: "GSAP", category: "tool", icon: "gsap", url: null },
] as const;

const fallback = {
  name: "Fattah",
  subline:
    "I build fast, reliable websites and web apps. When a product needs AI or machine learning, I design it in from the start instead of bolting it on later.",
};

export default async function HomePage() {
  // Content comes from the CMS (cached, refreshed when you save in /admin).
  // If Supabase is unreachable the page still renders with defaults.
  const [settings, projects, services, stack, experiences] = await Promise.all([
    getSiteSettings().catch(() => null),
    getProjects().catch(() => []),
    getServices().catch(() => []),
    getStack().catch(() => []),
    getExperiences().catch(() => []),
  ]);

  const name = settings?.full_name || fallback.name;
  const whatsapp = settings?.whatsapp ? `https://wa.me/${settings.whatsapp}` : null;

  const workItems: WorkCardItem[] = projects.map((project) => ({
    id: String(project.id),
    category: project.category === "ds" ? "ds" : "web",
    isPlaceholder: false,
    title: project.title,
    slug: project.slug,
    summary: project.summary || null,
    year: project.year,
    role: project.role,
    client: project.client,
    problem: project.problem,
    solution: project.solution,
    result: project.result,
    liveUrl: project.live_url,
    repoUrl: project.repo_url,
    coverSrc: mediaUrl(project.cover_path),
    stack: (project.stack ?? [])
      .map((entry) => entry.item?.name)
      .filter((label): label is string => Boolean(label)),
  }));

  const serviceItems: ServiceItem[] = services.map((service) => ({
    id: String(service.id),
    title: service.title,
    description: service.description,
    priceFrom: service.price_from,
    priceNote: service.price_note,
    features: service.features ?? [],
  }));

  const rawStack = stack.length > 0 ? stack : DEFAULT_STACK_SEEDS;
  const stackItems: StackPillItem[] = rawStack.map((item) => {
    const icon = resolveSimpleIcon(item.icon, item.name);
    return {
      id: String(item.id),
      name: item.name,
      category: item.category,
      url: item.url,
      iconPath: icon?.path ?? null,
      iconHex: icon?.hex ?? null,
    };
  });

  const experienceItems: ExperienceItem[] = experiences.map((exp) => ({
    id: String(exp.id),
    role: exp.role,
    organization: exp.organization,
    organizationUrl: exp.organization_url,
    location: exp.location,
    employmentType: exp.employment_type,
    startDate: exp.start_date,
    endDate: exp.end_date,
    description: exp.description,
  }));

  const socials: SocialLink[] = Array.isArray(settings?.socials)
    ? settings.socials.flatMap((entry) => {
        if (typeof entry !== "object" || entry === null || Array.isArray(entry)) return [];
        const { label, url } = entry as { label?: unknown; url?: unknown };
        return typeof label === "string" && typeof url === "string" ? [{ label, url }] : [];
      })
    : [];

  return (
    <>
      <SiteHeader name={name} availability={settings?.availability ?? null} whatsappHref={whatsapp} email={settings?.email ?? null} />
      <main>
        <Hero name={name} subline={settings?.headline || fallback.subline} portraitSrc={mediaUrl(settings?.avatar_path)} />
        <LatestWork items={workItems} whatsappHref={whatsapp} />
        <ServicesSection
          services={serviceItems}
          stack={stackItems}
          whatsappNumber={settings?.whatsapp ?? null}
          email={settings?.email ?? null}
        />
        <AboutSection
          name={name}
          bio={settings?.bio ?? null}
          location={settings?.location ?? null}
          availability={settings?.availability ?? null}
          resumeUrl={settings?.resume_url ?? null}
          experiences={experienceItems}
        />
        <ContactSection
          name={name}
          location={settings?.location ?? null}
          availability={settings?.availability ?? null}
          whatsappNumber={settings?.whatsapp ?? null}
          email={settings?.email ?? null}
          socials={socials}
        />
      </main>
      <SiteFooter name={name} location={settings?.location ?? null} />
    </>
  );
}
