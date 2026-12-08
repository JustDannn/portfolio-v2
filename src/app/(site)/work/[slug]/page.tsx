import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/site-header";
import {
  WorkDetail,
  type ColorSwatch,
  type HighlightMetric,
  type NextProjectLink,
  type TypeSpecimen,
  type WorkDetailData,
} from "@/components/site/work-detail";
import type { ProjectCategory } from "@/lib/cms/constants";
import { mediaUrl } from "@/lib/cms/media";
import { getProjectBySlug, getProjects, getSiteSettings } from "@/lib/cms/queries";

const PLACEHOLDER_SLUG_RE = /^placeholder-(web|ds)-([1-9]|1[0-2])$/;

function parsePlaceholderSlug(slug: string): { category: ProjectCategory; index: number } | null {
  const match = PLACEHOLDER_SLUG_RE.exec(slug);
  if (!match) return null;
  return {
    category: match[1] as ProjectCategory,
    index: Number(match[2]),
  };
}

function parseHighlights(raw: unknown): HighlightMetric[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is HighlightMetric =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof (item as HighlightMetric).value === "string" &&
      typeof (item as HighlightMetric).label === "string",
  );
}

function parseColorPalette(raw: unknown): ColorSwatch[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is ColorSwatch =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof (item as ColorSwatch).name === "string" &&
      typeof (item as ColorSwatch).hex === "string",
  );
}

function parseTypography(raw: unknown): TypeSpecimen[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is TypeSpecimen =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof (item as TypeSpecimen).role === "string" &&
      typeof (item as TypeSpecimen).family === "string",
  );
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const placeholder = parsePlaceholderSlug(slug);
  if (placeholder) {
    return {
      title: `${placeholder.category === "ds" ? "Data Science" : "Web"} Case Study · Fattah`,
    };
  }

  const project = await getProjectBySlug(slug).catch(() => null);
  if (!project) return { title: "Work · Fattah" };

  return {
    title: `${project.title} · Fattah`,
    description: project.summary || undefined,
  };
}

function WorkDetailSkeleton() {
  return (
    <div className="min-h-dvh bg-[#f6f6f4] px-5 pt-24 pb-20 sm:px-10 sm:pt-28 lg:px-14">
      <div className="mx-auto max-w-[88rem]">
        <div className="h-9 w-36 bg-[#e9e9e5]" />
        <div className="mt-10 h-14 w-2/3 bg-[#e9e9e5]" />
        <div className="mt-10 aspect-[16/9] w-full border border-[#171615]/12 bg-[#eaeae6]" />
      </div>
    </div>
  );
}

async function WorkDetailLoader({ params }: Pick<PageProps<"/work/[slug]">, "params">) {
  const { slug } = await params;
  const [settings, projects, project] = await Promise.all([
    getSiteSettings().catch(() => null),
    getProjects().catch(() => []),
    getProjectBySlug(slug).catch(() => null),
  ]);

  const name = settings?.full_name || "Fattah";
  const whatsapp = settings?.whatsapp ? `https://wa.me/${settings.whatsapp}` : null;

  let detail: WorkDetailData | null = null;
  let nextProject: NextProjectLink | null = null;

  if (project) {
    const category: ProjectCategory = project.category === "ds" ? "ds" : "web";
    const stack = (project.stack ?? [])
      .map((entry) => entry.item?.name)
      .filter((label): label is string => Boolean(label));

    detail = {
      id: String(project.id),
      slug: project.slug,
      category,
      isPlaceholder: false,
      title: project.title,
      summary: project.summary || null,
      year: project.year,
      role: project.role,
      client: project.client,
      problem: project.problem,
      designProcess: project.design_process,
      solution: project.solution,
      result: project.result,
      liveUrl: project.live_url,
      repoUrl: project.repo_url,
      coverSrc: mediaUrl(project.cover_path),
      designGallery: (project.design_gallery_paths ?? [])
        .map((path) => mediaUrl(path))
        .filter((url): url is string => Boolean(url)),
      gallery: (project.gallery_paths ?? [])
        .map((path) => mediaUrl(path))
        .filter((url): url is string => Boolean(url)),
      highlights: parseHighlights(project.highlights),
      colorPalette: parseColorPalette(project.color_palette),
      typography: parseTypography(project.typography),
      stack,
    };

    const sameCategory = projects.filter((p) => (p.category === "ds" ? "ds" : "web") === category);
    const pool = sameCategory.length > 1 ? sameCategory : projects;
    const currentIdx = pool.findIndex((p) => p.slug === project.slug);
    if (pool.length > 1 && currentIdx !== -1) {
      const next = pool[(currentIdx + 1) % pool.length];
      nextProject = {
        slug: next.slug,
        category: next.category === "ds" ? "ds" : "web",
        title: next.title,
        isPlaceholder: false,
      };
    }
  } else {
    const placeholder = parsePlaceholderSlug(slug);
    if (!placeholder) notFound();

    detail = {
      id: slug,
      slug,
      category: placeholder.category,
      isPlaceholder: true,
      title: null,
      summary: null,
      year: null,
      role: null,
      client: null,
      problem: null,
      designProcess: null,
      solution: null,
      result: null,
      liveUrl: null,
      repoUrl: null,
      coverSrc: null,
      designGallery: [],
      gallery: [],
      highlights: [],
      colorPalette: [],
      typography: [],
      stack: [],
    };

    const nextIdx = (placeholder.index % 12) + 1;
    nextProject = {
      slug: `placeholder-${placeholder.category}-${nextIdx}`,
      category: placeholder.category,
      title: null,
      isPlaceholder: true,
    };
  }

  return (
    <>
      <SiteHeader
        name={name}
        availability={settings?.availability ?? null}
        whatsappHref={whatsapp}
        email={settings?.email ?? null}
        homeHref="/"
      />
      <main>
        <WorkDetail project={detail} nextProject={nextProject} whatsappHref={whatsapp} />
      </main>
    </>
  );
}

export default function WorkDetailPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <Suspense fallback={<WorkDetailSkeleton />}>
      <WorkDetailLoader params={params} />
    </Suspense>
  );
}
