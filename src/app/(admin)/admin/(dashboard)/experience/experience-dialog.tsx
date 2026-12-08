"use client";

import { PencilIcon, PlusIcon } from "lucide-react";
import { FormDialog } from "@/components/admin/form-dialog";
import { Button } from "@/components/ui/button";
import type { Tables } from "@/lib/supabase/database.types";
import { ExperienceForm } from "./experience-form";

export function ExperienceDialog({ item }: { item?: Tables<"experiences"> }) {
  return (
    <FormDialog
      title={item ? "Edit experience" : "Add experience"}
      trigger={
        item ? (
          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${item.role} at ${item.organization}`}>
            <PencilIcon />
          </Button>
        ) : (
          <Button>
            <PlusIcon data-icon="inline-start" />
            Add experience
          </Button>
        )
      }
    >
      {(close) => <ExperienceForm item={item} onDone={close} />}
    </FormDialog>
  );
}
