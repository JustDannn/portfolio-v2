import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { FolderKanbanIcon, PencilIcon, PlusIcon, StarIcon } from "lucide-react";
import { DeleteButton } from "@/components/admin/delete-button";
import { PageHeader } from "@/components/admin/page-header";
import { TableSkeleton } from "@/components/admin/skeletons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdmin } from "@/lib/cms/auth";
import { deleteProject } from "./actions";

export const metadata: Metadata = { title: "Projects" };

async function ProjectList() {
  const { supabase } = await requireAdmin();
  const { data: projects, error } = await supabase
    .from("projects")
    .select("id, title, slug, category, year, published, featured, sort_order, updated_at")
    .order("sort_order")
    .order("created_at", { ascending: false });
  if (error) throw error;

  return (
    <>
      {projects.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderKanbanIcon />
            </EmptyMedia>
            <EmptyTitle>No projects yet</EmptyTitle>
            <EmptyDescription>Use New project to add your first case study.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Year</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-24 pr-4 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="pl-4">
                    <Link href={`/admin/projects/${p.id}`} className="flex items-center gap-2 font-medium hover:underline">
                      {p.featured && <StarIcon className="size-3.5 fill-current text-muted-foreground" aria-label="Featured" />}
                      {p.title}
                    </Link>
                    <span className="text-xs text-muted-foreground">/work/{p.slug}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{p.category === "ds" ? "Data Science" : "Web"}</Badge>
                  </TableCell>
                  <TableCell className="tabular-nums">{p.year ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={p.published ? "default" : "secondary"}>{p.published ? "Published" : "Draft"}</Badge>
                  </TableCell>
                  <TableCell className="pr-4 text-right">
                    <Button variant="ghost" size="icon-sm" aria-label={`Edit ${p.title}`} nativeButton={false} render={<Link href={`/admin/projects/${p.id}`} />}>
                      <PencilIcon />
                    </Button>
                    <DeleteButton action={deleteProject.bind(null, p.id)} itemName={p.title} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </>
  );
}

export default function ProjectsPage() {
  return (
    <>
      <PageHeader
        title="Projects"
        description="Case studies shown on the site."
        actions={
          <Button nativeButton={false} render={<Link href="/admin/projects/new" />}>
            <PlusIcon data-icon="inline-start" />
            New project
          </Button>
        }
      />
      <Suspense fallback={<TableSkeleton />}>
        <ProjectList />
      </Suspense>
    </>
  );
}
