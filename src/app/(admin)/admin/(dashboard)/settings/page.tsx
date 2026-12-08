import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/page-header";
import { FormSkeleton } from "@/components/admin/skeletons";
import { requireAdmin } from "@/lib/cms/auth";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Site settings" };

async function Settings() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("site_settings").select("*").single();
  if (error) throw error;
  return <SettingsForm settings={data} />;
}

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Site settings" description="Your name, contact details and links." />
      <Suspense fallback={<FormSkeleton />}>
        <Settings />
      </Suspense>
    </>
  );
}
