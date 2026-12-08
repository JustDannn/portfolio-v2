import type { Metadata } from "next";
import { Suspense } from "react";
import { PackageIcon } from "lucide-react";
import { DeleteButton } from "@/components/admin/delete-button";
import { PageHeader } from "@/components/admin/page-header";
import { TableSkeleton } from "@/components/admin/skeletons";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdmin } from "@/lib/cms/auth";
import { deleteService } from "./actions";
import { ServiceDialog } from "./service-dialog";

export const metadata: Metadata = { title: "Services" };

const idr = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

async function ServiceList() {
  const { supabase } = await requireAdmin();
  const { data: items, error } = await supabase.from("services").select("*").order("sort_order").order("created_at");
  if (error) throw error;

  return (
    <>
      {items.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PackageIcon />
            </EmptyMedia>
            <EmptyTitle>No packages yet</EmptyTitle>
            <EmptyDescription>e.g. “Sistem Voting Organisasi, mulai Rp …”.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Package</TableHead>
                <TableHead>From</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-24 pr-4 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="pl-4 font-medium">{item.title}</TableCell>
                  <TableCell className="tabular-nums">{item.price_from === null ? "Quote" : idr.format(item.price_from)}</TableCell>
                  <TableCell>
                    <Badge variant={item.published ? "default" : "secondary"}>{item.published ? "Published" : "Draft"}</Badge>
                  </TableCell>
                  <TableCell className="pr-4 text-right">
                    <ServiceDialog item={item} />
                    <DeleteButton action={deleteService.bind(null, item.id)} itemName={item.title} />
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

export default function ServicesPage() {
  return (
    <>
      <PageHeader title="Services" description="Packages clients can buy, with starting prices." actions={<ServiceDialog />} />
      <Suspense fallback={<TableSkeleton rows={4} />}>
        <ServiceList />
      </Suspense>
    </>
  );
}
