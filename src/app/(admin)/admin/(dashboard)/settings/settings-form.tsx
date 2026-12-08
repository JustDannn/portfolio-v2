"use client";

import { useActionState } from "react";
import { ImageUpload } from "@/components/admin/image-upload";
import { ListEditor } from "@/components/admin/list-editor";
import { SubmitButton } from "@/components/admin/submit-button";
import { fieldErrors, useActionFeedback } from "@/components/admin/use-action-feedback";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Tables } from "@/lib/supabase/database.types";
import { saveSettings } from "./actions";

export function SettingsForm({ settings }: { settings: Tables<"site_settings"> }) {
  const [state, action] = useActionState(saveSettings, null);
  useActionFeedback(state);
  const err = (name: string) => fieldErrors(state, name);
  const invalid = (name: string) => Boolean(state?.errors?.[name]);

  return (
    <form action={action} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Shown in the hero and about section.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="avatar">Photo</FieldLabel>
              <ImageUpload id="avatar" name="avatar_path" folder="profile" defaultValue={settings.avatar_path} aspect="aspect-square max-w-40" />
            </Field>
            <Field data-invalid={invalid("full_name")}>
              <FieldLabel htmlFor="full_name">Name</FieldLabel>
              <Input id="full_name" name="full_name" defaultValue={settings.full_name} aria-invalid={invalid("full_name")} />
              <FieldError errors={err("full_name")} />
            </Field>
            <Field>
              <FieldLabel htmlFor="headline">Headline</FieldLabel>
              <Input id="headline" name="headline" defaultValue={settings.headline} placeholder="I build web tools that turn messy data into something people can use." />
            </Field>
            <Field>
              <FieldLabel htmlFor="bio">Bio</FieldLabel>
              <Textarea id="bio" name="bio" defaultValue={settings.bio} rows={5} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="location">Location</FieldLabel>
                <Input id="location" name="location" defaultValue={settings.location ?? ""} placeholder="Surabaya, Indonesia" />
              </Field>
              <Field>
                <FieldLabel htmlFor="availability">Availability</FieldLabel>
                <Input id="availability" name="availability" defaultValue={settings.availability ?? ""} placeholder="Open for freelance" />
              </Field>
            </div>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact</CardTitle>
          <CardDescription>WhatsApp is the main call to action.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={invalid("whatsapp")}>
                <FieldLabel htmlFor="whatsapp">WhatsApp number</FieldLabel>
                <Input id="whatsapp" name="whatsapp" inputMode="tel" defaultValue={settings.whatsapp ?? ""} placeholder="6281234567890" aria-invalid={invalid("whatsapp")} />
                <FieldDescription>With country code, no leading 0.</FieldDescription>
                <FieldError errors={err("whatsapp")} />
              </Field>
              <Field data-invalid={invalid("email")}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" name="email" type="email" defaultValue={settings.email ?? ""} aria-invalid={invalid("email")} />
                <FieldError errors={err("email")} />
              </Field>
            </div>
            <Field data-invalid={invalid("resume_url")}>
              <FieldLabel htmlFor="resume_url">CV / résumé link</FieldLabel>
              <Input id="resume_url" name="resume_url" type="url" defaultValue={settings.resume_url ?? ""} placeholder="https://" aria-invalid={invalid("resume_url")} />
              <FieldError errors={err("resume_url")} />
            </Field>
            <Field data-invalid={invalid("socials")}>
              <FieldLabel>Social links</FieldLabel>
              <ListEditor
                name="socials"
                addLabel="Add link"
                defaultValue={settings.socials as Record<string, string>[]}
                columns={[
                  { key: "label", label: "Label", placeholder: "GitHub", className: "w-32" },
                  { key: "url", label: "URL", placeholder: "https://github.com/…" },
                ]}
              />
              <FieldError errors={err("socials")} />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end">
          <SubmitButton>Save settings</SubmitButton>
        </CardFooter>
      </Card>
    </form>
  );
}
