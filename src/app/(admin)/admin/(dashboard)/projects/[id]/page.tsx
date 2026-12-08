import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeftIcon } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { FormSkeleton } from "@/components/admin/skeletons";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/cms/auth";
import { updateProject } from "../actions";
import { ProjectForm } from "../project-form";

export const metadata: Metadata = { title: "Edit project" };

async function EditProject({ params }: Pick<PageProps<"/admin/projects/[id]">, "params">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const { supabase } = await requireAdmin();
  const [project, stack] = await Promise.all([
    supabase.from("projects").select("*, project_stack(stack_item_id)").eq("id", id).maybeSingle(),
    supabase.from("stack_items").select("id, name, category").order("sort_order").order("name"),
  ]);
  if (project.error) throw project.error;
  if (stack.error) throw stack.error;
  if (!project.data) notFound();

  const { project_stack, ...row } = project.data;
  return (
    <>
      <PageHeader title={row.title} description={row.published ? "Published" : "Draft"} actions={<BackButton />} />
      <ProjectForm
        project={{ ...row, stack_ids: project_stack.map((s) => s.stack_item_id) }}
        stack={stack.data}
        action={updateProject.bind(null, id)}
      />
    </>
  );
}

function BackButton() {
  return (
    <Button variant="outline" nativeButton={false} render={<Link href="/admin/projects" />}>
      <ArrowLeftIcon data-icon="inline-start" />
      All projects
    </Button>
  );
}

export default function EditProjectPage({ params }: PageProps<"/admin/projects/[id]">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="Loading…" actions={<BackButton />} />
          <FormSkeleton cards={3} />
        </>
      }
    >
      <EditProject params={params} />
    </Suspense>
  );
}
