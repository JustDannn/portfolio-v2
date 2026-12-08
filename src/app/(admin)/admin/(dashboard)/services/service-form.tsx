"use client";

import { useActionState } from "react";
import { ListEditor } from "@/components/admin/list-editor";
import { SubmitButton } from "@/components/admin/submit-button";
import { fieldErrors, useActionFeedback } from "@/components/admin/use-action-feedback";
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Tables } from "@/lib/supabase/database.types";
import { saveService } from "./actions";

export function ServiceForm({ item, onDone }: { item?: Tables<"services">; onDone: () => void }) {
  const [state, action] = useActionState(saveService.bind(null, item?.id ?? null), null);
  useActionFeedback(state, onDone);
  const err = (name: string) => fieldErrors(state, name);
  const invalid = (name: string) => Boolean(state?.errors?.[name]);

  return (
    <form action={action}>
      <FieldGroup>
        <Field data-invalid={invalid("title")}>
          <FieldLabel htmlFor="title">Package name</FieldLabel>
          <Input id="title" name="title" defaultValue={item?.title} placeholder="Sistem Voting Organisasi" aria-invalid={invalid("title")} required />
          <FieldError errors={err("title")} />
        </Field>
        <Field>
          <FieldLabel htmlFor="description">Description</FieldLabel>
          <Textarea id="description" name="description" defaultValue={item?.description} rows={3} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={invalid("price_from")}>
            <FieldLabel htmlFor="price_from">Starting price</FieldLabel>
            <InputGroup>
              <InputGroupAddon>
                <InputGroupText>Rp</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput id="price_from" name="price_from" inputMode="numeric" defaultValue={item?.price_from ?? ""} placeholder="500000" aria-invalid={invalid("price_from")} />
            </InputGroup>
            <FieldDescription>Leave empty for “ask for a quote”.</FieldDescription>
            <FieldError errors={err("price_from")} />
          </Field>
          <Field>
            <FieldLabel htmlFor="price_note">Price note</FieldLabel>
            <Input id="price_note" name="price_note" defaultValue={item?.price_note ?? ""} placeholder="per event" />
          </Field>
        </div>
        <Field data-invalid={invalid("features")}>
          <FieldLabel>What’s included</FieldLabel>
          <ListEditor name="features" asStrings addLabel="Add item" defaultValue={item?.features ?? []} columns={[{ key: "text", label: "Feature", placeholder: "QR code per voter" }]} />
          <FieldError errors={err("features")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel htmlFor="published">Published</FieldLabel>
            </FieldContent>
            <Switch id="published" name="published" defaultChecked={item?.published ?? false} />
          </Field>
          <Field>
            <FieldLabel htmlFor="sort_order">Sort order</FieldLabel>
            <Input id="sort_order" name="sort_order" type="number" defaultValue={item?.sort_order ?? 0} />
          </Field>
        </div>
        <SubmitButton>{item ? "Save" : "Add service"}</SubmitButton>
      </FieldGroup>
    </form>
  );
}
