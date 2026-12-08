"use client";

import { PencilIcon, PlusIcon } from "lucide-react";
import { FormDialog } from "@/components/admin/form-dialog";
import { Button } from "@/components/ui/button";
import type { Tables } from "@/lib/supabase/database.types";
import { StackForm } from "./stack-form";

export function StackDialog({ item }: { item?: Tables<"stack_items"> }) {
  return (
    <FormDialog
      title={item ? `Edit ${item.name}` : "Add to stack"}
      trigger={
        item ? (
          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${item.name}`}>
            <PencilIcon />
          </Button>
        ) : (
          <Button>
            <PlusIcon data-icon="inline-start" />
            Add item
          </Button>
        )
      }
    >
      {(close) => <StackForm item={item} onDone={close} />}
    </FormDialog>
  );
}
