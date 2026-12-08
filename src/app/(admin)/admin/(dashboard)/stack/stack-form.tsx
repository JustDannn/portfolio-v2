"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/admin/submit-button";
import { fieldErrors, useActionFeedback } from "@/components/admin/use-action-feedback";
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { STACK_CATEGORIES } from "@/lib/cms/constants";
import type { Tables } from "@/lib/supabase/database.types";
import { saveStackItem } from "./actions";

const categories = STACK_CATEGORIES.map((c) => ({ value: c, label: c[0].toUpperCase() + c.slice(1) }));

export function StackForm({ item, onDone }: { item?: Tables<"stack_items">; onDone: () => void }) {
  const [state, action] = useActionState(saveStackItem.bind(null, item?.id ?? null), null);
  useActionFeedback(state, onDone);
  const err = (name: string) => fieldErrors(state, name);
  const invalid = (name: string) => Boolean(state?.errors?.[name]);

  return (
    <form action={action}>
      <FieldGroup>
        <Field data-invalid={invalid("name")}>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input id="name" name="name" defaultValue={item?.name} placeholder="Next.js" aria-invalid={invalid("name")} required />
          <FieldError errors={err("name")} />
        </Field>
        <Field data-invalid={invalid("category")}>
          <FieldLabel htmlFor="category">Category</FieldLabel>
          <Select name="category" items={categories} defaultValue={item?.category ?? "tool"}>
            <SelectTrigger id="category" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {categories.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldError errors={err("category")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="icon">Icon</FieldLabel>
            <Input id="icon" name="icon" defaultValue={item?.icon ?? ""} placeholder="nextdotjs" />
            <FieldDescription>A simpleicons.org slug.</FieldDescription>
          </Field>
          <Field className="max-w-32">
            <FieldLabel htmlFor="sort_order">Sort order</FieldLabel>
            <Input id="sort_order" name="sort_order" type="number" defaultValue={item?.sort_order ?? 0} />
          </Field>
        </div>
        <Field data-invalid={invalid("url")}>
          <FieldLabel htmlFor="url">Website</FieldLabel>
          <Input id="url" name="url" type="url" defaultValue={item?.url ?? ""} placeholder="https://" aria-invalid={invalid("url")} />
          <FieldError errors={err("url")} />
        </Field>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="published">Show on site</FieldLabel>
          </FieldContent>
          <Switch id="published" name="published" defaultChecked={item?.published ?? true} />
        </Field>
        <SubmitButton>{item ? "Save" : "Add item"}</SubmitButton>
      </FieldGroup>
    </form>
  );
}
