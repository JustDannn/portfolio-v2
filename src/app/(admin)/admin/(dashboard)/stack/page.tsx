import type { Metadata } from "next";
import { Suspense } from "react";
import { LayersIcon } from "lucide-react";
import { DeleteButton } from "@/components/admin/delete-button";
import { PageHeader } from "@/components/admin/page-header";
import { TableSkeleton } from "@/components/admin/skeletons";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdmin } from "@/lib/cms/auth";
import { deleteStackItem } from "./actions";
import { StackDialog } from "./stack-dialog";

export const metadata: Metadata = { title: "Tech stack" };

async function StackList() {
  const { supabase } = await requireAdmin();
  const { data: items, error } = await supabase.from("stack_items").select("*").order("category").order("sort_order").order("name");
  if (error) throw error;

  return (
    <>
      {items.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <LayersIcon />
            </EmptyMedia>
            <EmptyTitle>Your stack is empty</EmptyTitle>
            <EmptyDescription>Add the languages, frameworks and tools you use.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-24 pr-4 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="pl-4 font-medium">{item.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{item.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.published ? "default" : "secondary"}>{item.published ? "Shown" : "Hidden"}</Badge>
                  </TableCell>
                  <TableCell className="pr-4 text-right">
                    <StackDialog item={item} />
                    <DeleteButton action={deleteStackItem.bind(null, item.id)} itemName={item.name} />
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

export default function StackPage() {
  return (
    <>
      <PageHeader title="Tech stack" description="Tools you work with. Tick them on each project." actions={<StackDialog />} />
      <Suspense fallback={<TableSkeleton rows={4} />}>
        <StackList />
      </Suspense>
    </>
  );
}
