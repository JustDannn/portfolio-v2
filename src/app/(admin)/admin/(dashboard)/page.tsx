import type { Metadata } from "next";
import Link from "next/link";
import { BriefcaseIcon, FolderKanbanIcon, LayersIcon, PackageIcon } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/cms/auth";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage() {
  const { supabase } = await requireAdmin();
  const count = async (table: "projects" | "stack_items" | "experiences" | "services") => {
    const [all, published] = await Promise.all([
      supabase.from(table).select("*", { count: "exact", head: true }),
      supabase.from(table).select("*", { count: "exact", head: true }).eq("published", true),
    ]);
    return { all: all.count ?? 0, published: published.count ?? 0 };
  };
  const [projects, stack, experience, services, current] = await Promise.all([
    count("projects"),
    count("stack_items"),
    count("experiences"),
    count("services"),
    supabase.from("experiences").select("role, organization").is("end_date", null).order("start_date", { ascending: false }).limit(1).maybeSingle(),
  ]);

  const cards = [
    { href: "/admin/projects", label: "Projects", icon: FolderKanbanIcon, ...projects },
    { href: "/admin/stack", label: "Tech stack", icon: LayersIcon, ...stack },
    { href: "/admin/experience", label: "Experience", icon: BriefcaseIcon, ...experience },
    { href: "/admin/services", label: "Services", icon: PackageIcon, ...services },
  ];

  return (
    <>
      <PageHeader
        title="Overview"
        description={
          current.data ? `Current job: ${current.data.role} at ${current.data.organization}` : "No current job set. Add one under Experience with no end date."
        }
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
            <Card className="transition-colors hover:bg-muted/50">
              <CardHeader>
                <CardDescription className="flex items-center gap-2">
                  <c.icon className="size-4" />
                  {c.label}
                </CardDescription>
                <CardTitle className="text-3xl tabular-nums">{c.all}</CardTitle>
                <CardDescription>{c.published} published</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
