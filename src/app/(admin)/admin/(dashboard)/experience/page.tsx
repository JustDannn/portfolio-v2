import type { Metadata } from "next";
import { Suspense } from "react";
import { BriefcaseIcon } from "lucide-react";
import { DeleteButton } from "@/components/admin/delete-button";
import { PageHeader } from "@/components/admin/page-header";
import { TableSkeleton } from "@/components/admin/skeletons";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdmin } from "@/lib/cms/auth";
import { deleteExperience } from "./actions";
import { ExperienceDialog } from "./experience-dialog";

export const metadata: Metadata = { title: "Experience" };

const month = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });
const fmt = (d: string) => month.format(new Date(`${d}T00:00:00Z`));

async function ExperienceList() {
  const { supabase } = await requireAdmin();
  const { data: items, error } = await supabase
    .from("experiences")
    .select("*")
    .order("end_date", { ascending: false, nullsFirst: true })
    .order("start_date", { ascending: false });
  if (error) throw error;

  return (
    <>
      {items.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BriefcaseIcon />
            </EmptyMedia>
            <EmptyTitle>No experience yet</EmptyTitle>
            <EmptyDescription>Add your current job first.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Role</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-24 pr-4 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="pl-4">
                    <div className="font-medium">{item.role}</div>
                    <div className="text-xs text-muted-foreground">{item.organization}</div>
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {fmt(item.start_date)} – {item.end_date ? fmt(item.end_date) : "Present"}
                  </TableCell>
                  <TableCell className="flex gap-1">
                    {!item.end_date && <Badge>Current</Badge>}
                    {!item.published && <Badge variant="secondary">Hidden</Badge>}
                  </TableCell>
                  <TableCell className="pr-4 text-right">
                    <ExperienceDialog item={item} />
                    <DeleteButton action={deleteExperience.bind(null, item.id)} itemName={`${item.role} at ${item.organization}`} />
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

export default function ExperiencePage() {
  return (
    <>
      <PageHeader title="Experience" description="Jobs, freelance work and organizations. No end date means current." actions={<ExperienceDialog />} />
      <Suspense fallback={<TableSkeleton rows={4} />}>
        <ExperienceList />
      </Suspense>
    </>
  );
}
