import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/page-header";
import { FormSkeleton } from "@/components/admin/skeletons";
import { requireAdmin } from "@/lib/cms/auth";
import { createProject } from "../actions";
import { ProjectForm } from "../project-form";

export const metadata: Metadata = { title: "New project" };

async function NewProject() {
  const { supabase } = await requireAdmin();
  const { data: stack, error } = await supabase.from("stack_items").select("id, name, category").order("sort_order").order("name");
  if (error) throw error;
  return <ProjectForm stack={stack} action={createProject} />;
}

export default function NewProjectPage() {
  return (
    <>
      <PageHeader title="New project" />
      <Suspense fallback={<FormSkeleton cards={3} />}>
        <NewProject />
      </Suspense>
    </>
  );
}
