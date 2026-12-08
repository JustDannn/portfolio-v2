"use client";

import { useActionState, useState } from "react";
import { SubmitButton } from "@/components/admin/submit-button";
import { fieldErrors, useActionFeedback } from "@/components/admin/use-action-feedback";
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { EMPLOYMENT_TYPES } from "@/lib/cms/constants";
import type { Tables } from "@/lib/supabase/database.types";
import { saveExperience } from "./actions";

const types = EMPLOYMENT_TYPES.map((t) => ({ value: t, label: t[0].toUpperCase() + t.slice(1).replace("-", " ") }));

export function ExperienceForm({ item, onDone }: { item?: Tables<"experiences">; onDone: () => void }) {
  const [state, action] = useActionState(saveExperience.bind(null, item?.id ?? null), null);
  useActionFeedback(state, onDone);
  const err = (name: string) => fieldErrors(state, name);
  const invalid = (name: string) => Boolean(state?.errors?.[name]);
  const [current, setCurrent] = useState(item ? item.end_date === null : true);

  return (
    <form action={action}>
      <FieldGroup>
        <Field data-invalid={invalid("role")}>
          <FieldLabel htmlFor="role">Role</FieldLabel>
          <Input id="role" name="role" defaultValue={item?.role} placeholder="Web developer" aria-invalid={invalid("role")} required />
          <FieldError errors={err("role")} />
        </Field>
        <Field data-invalid={invalid("organization")}>
          <FieldLabel htmlFor="organization">Organization</FieldLabel>
          <Input id="organization" name="organization" defaultValue={item?.organization} aria-invalid={invalid("organization")} required />
          <FieldError errors={err("organization")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="employment_type">Type</FieldLabel>
            <Select name="employment_type" items={types} defaultValue={item?.employment_type ?? null}>
              <SelectTrigger id="employment_type" className="w-full">
                <SelectValue placeholder="Choose…" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {types.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor="location">Location</FieldLabel>
            <Input id="location" name="location" defaultValue={item?.location ?? ""} placeholder="Surabaya / Remote" />
          </Field>
        </div>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="current">I work here now</FieldLabel>
            <FieldDescription>Shown as your current job.</FieldDescription>
          </FieldContent>
          <Switch id="current" name="current" checked={current} onCheckedChange={setCurrent} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={invalid("start_date")}>
            <FieldLabel htmlFor="start_date">Start date</FieldLabel>
            <Input id="start_date" name="start_date" type="date" defaultValue={item?.start_date} aria-invalid={invalid("start_date")} required />
            <FieldError errors={err("start_date")} />
          </Field>
          <Field data-invalid={invalid("end_date")} data-disabled={current}>
            <FieldLabel htmlFor="end_date">End date</FieldLabel>
            <Input id="end_date" name="end_date" type="date" defaultValue={item?.end_date ?? ""} disabled={current} aria-invalid={invalid("end_date")} />
            <FieldError errors={err("end_date")} />
          </Field>
        </div>
        <Field data-invalid={invalid("organization_url")}>
          <FieldLabel htmlFor="organization_url">Organization website</FieldLabel>
          <Input id="organization_url" name="organization_url" type="url" defaultValue={item?.organization_url ?? ""} placeholder="https://" aria-invalid={invalid("organization_url")} />
          <FieldError errors={err("organization_url")} />
        </Field>
        <Field>
          <FieldLabel htmlFor="description">What you do there</FieldLabel>
          <Textarea id="description" name="description" defaultValue={item?.description} rows={4} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel htmlFor="published">Show on site</FieldLabel>
            </FieldContent>
            <Switch id="published" name="published" defaultChecked={item?.published ?? true} />
          </Field>
          <Field>
            <FieldLabel htmlFor="sort_order">Sort order</FieldLabel>
            <Input id="sort_order" name="sort_order" type="number" defaultValue={item?.sort_order ?? 0} />
          </Field>
        </div>
        <SubmitButton>{item ? "Save" : "Add experience"}</SubmitButton>
      </FieldGroup>
    </form>
  );
}
