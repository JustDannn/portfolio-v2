"use client";

import { PencilIcon, PlusIcon } from "lucide-react";
import { FormDialog } from "@/components/admin/form-dialog";
import { Button } from "@/components/ui/button";
import type { Tables } from "@/lib/supabase/database.types";
import { ServiceForm } from "./service-form";

export function ServiceDialog({ item }: { item?: Tables<"services"> }) {
  return (
    <FormDialog
      title={item ? `Edit ${item.title}` : "Add service"}
      trigger={
        item ? (
          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${item.title}`}>
            <PencilIcon />
          </Button>
        ) : (
          <Button>
            <PlusIcon data-icon="inline-start" />
            Add service
          </Button>
        )
      }
    >
      {(close) => <ServiceForm item={item} onDone={close} />}
    </FormDialog>
  );
}
