"use client";

import { useActionState, useState } from "react";
import { GalleryUpload } from "@/components/admin/gallery-upload";
import { ImageUpload } from "@/components/admin/image-upload";
import { ListEditor } from "@/components/admin/list-editor";
import { SubmitButton } from "@/components/admin/submit-button";
import { fieldErrors, useActionFeedback } from "@/components/admin/use-action-feedback";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { ActionState } from "@/lib/cms/action-state";
import type { Tables } from "@/lib/supabase/database.types";

type Project = Tables<"projects"> & { stack_ids: number[] };
type StackItem = Pick<Tables<"stack_items">, "id" | "name" | "category">;

const projectCategories = [
  { value: "web", label: "Web" },
  { value: "ds", label: "Data Science" },
];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export function ProjectForm({
  project,
  stack,
  action,
}: {
  project?: Project;
  stack: StackItem[];
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
}) {
  const [state, formAction] = useActionState(action, null);
  useActionFeedback(state);
  const err = (name: string) => fieldErrors(state, name);
  const invalid = (name: string) => Boolean(state?.errors?.[name]);

  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(project));
  const [stackIds, setStackIds] = useState<number[]>(project?.stack_ids ?? []);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Basics</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={invalid("title")}>
              <FieldLabel htmlFor="title">Title</FieldLabel>
              <Input
                id="title"
                name="title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!slugTouched) setSlug(slugify(e.target.value));
                }}
                aria-invalid={invalid("title")}
                required
              />
              <FieldError errors={err("title")} />
            </Field>
            <Field data-invalid={invalid("slug")}>
              <FieldLabel htmlFor="slug">URL slug</FieldLabel>
              <Input
                id="slug"
                name="slug"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                aria-invalid={invalid("slug")}
                required
              />
              <FieldDescription>/work/{slug || "…"}</FieldDescription>
              <FieldError errors={err("slug")} />
            </Field>
            <Field data-invalid={invalid("category")}>
              <FieldLabel htmlFor="category">Category</FieldLabel>
              <Select name="category" items={projectCategories} defaultValue={project?.category === "ds" ? "ds" : "web"}>
                <SelectTrigger id="category" className="w-full sm:max-w-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {projectCategories.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldError errors={err("category")} />
            </Field>
            <Field>
              <FieldLabel htmlFor="summary">One-line summary</FieldLabel>
              <Input id="summary" name="summary" defaultValue={project?.summary} placeholder="QR voting for 52 market-day tenants, results live on the night." />
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field data-invalid={invalid("year")}>
                <FieldLabel htmlFor="year">Year</FieldLabel>
                <Input id="year" name="year" inputMode="numeric" defaultValue={project?.year ?? ""} aria-invalid={invalid("year")} />
                <FieldError errors={err("year")} />
              </Field>
              <Field>
                <FieldLabel htmlFor="role">Your role</FieldLabel>
                <Input id="role" name="role" defaultValue={project?.role ?? ""} placeholder="Full-stack developer" />
              </Field>
              <Field>
                <FieldLabel htmlFor="client">Client</FieldLabel>
                <Input id="client" name="client" defaultValue={project?.client ?? ""} placeholder="HIMASDATA" />
              </Field>
            </div>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Case study</CardTitle>
          <CardDescription>Problem → planning &amp; design process → what you built → result.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="problem">Problem</FieldLabel>
              <Textarea id="problem" name="problem" defaultValue={project?.problem ?? ""} rows={4} />
            </Field>
            <Field>
              <FieldLabel htmlFor="design_process">Planning &amp; design process</FieldLabel>
              <Textarea
                id="design_process"
                name="design_process"
                defaultValue={project?.design_process ?? ""}
                rows={4}
                placeholder="Architecture, user flow, wireframes, or data pipeline design…"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="solution">What you built</FieldLabel>
              <Textarea id="solution" name="solution" defaultValue={project?.solution ?? ""} rows={4} />
            </Field>
            <Field>
              <FieldLabel htmlFor="result">Result</FieldLabel>
              <Textarea id="result" name="result" defaultValue={project?.result ?? ""} rows={4} />
            </Field>
            <Field data-invalid={invalid("highlights")}>
              <FieldLabel>Key numbers</FieldLabel>
              <ListEditor
                name="highlights"
                addLabel="Add number"
                defaultValue={(project?.highlights as Record<string, string>[]) ?? []}
                columns={[
                  { key: "value", label: "Value", placeholder: "52", className: "w-28" },
                  { key: "label", label: "Label", placeholder: "tenants voted on" },
                ]}
              />
              <FieldError errors={err("highlights")} />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Visual identity</CardTitle>
          <CardDescription>Optional color palette and typography shown on the case-study page.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={invalid("color_palette")}>
              <FieldLabel>Color palette</FieldLabel>
              <ListEditor
                name="color_palette"
                addLabel="Add color"
                defaultValue={(project?.color_palette as Record<string, string>[]) ?? []}
                columns={[
                  { key: "name", label: "Name", placeholder: "Primary", className: "flex-1" },
                  { key: "hex", label: "Hex", placeholder: "#1e9a64", className: "w-32 font-mono" },
                ]}
              />
              <FieldError errors={err("color_palette")} />
            </Field>
            <Field data-invalid={invalid("typography")}>
              <FieldLabel>Typography</FieldLabel>
              <ListEditor
                name="typography"
                addLabel="Add typeface"
                defaultValue={(project?.typography as Record<string, string>[]) ?? []}
                columns={[
                  { key: "role", label: "Role", placeholder: "Display / Body", className: "w-36" },
                  { key: "family", label: "Font family", placeholder: "Anton", className: "flex-1" },
                  { key: "note", label: "Usage note", placeholder: "Headlines & labels", className: "flex-1" },
                ]}
              />
              <FieldError errors={err("typography")} />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Images &amp; links</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="cover">Cover image</FieldLabel>
              <ImageUpload id="cover" name="cover_path" folder="projects" defaultValue={project?.cover_path} />
            </Field>
            <Field>
              <FieldLabel htmlFor="design_gallery">UI/UX &amp; wireframe screenshots</FieldLabel>
              <GalleryUpload
                id="design_gallery"
                name="design_gallery_paths"
                folder="projects/design"
                defaultValue={project?.design_gallery_paths}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="gallery">Live website / output screenshots</FieldLabel>
              <GalleryUpload id="gallery" name="gallery_paths" folder="projects" defaultValue={project?.gallery_paths} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={invalid("live_url")}>
                <FieldLabel htmlFor="live_url">Live URL</FieldLabel>
                <Input id="live_url" name="live_url" type="url" defaultValue={project?.live_url ?? ""} placeholder="https://" aria-invalid={invalid("live_url")} />
                <FieldError errors={err("live_url")} />
              </Field>
              <Field data-invalid={invalid("repo_url")}>
                <FieldLabel htmlFor="repo_url">Repository URL</FieldLabel>
                <Input id="repo_url" name="repo_url" type="url" defaultValue={project?.repo_url ?? ""} placeholder="https://github.com/…" aria-invalid={invalid("repo_url")} />
                <FieldError errors={err("repo_url")} />
              </Field>
            </div>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tech stack</CardTitle>
          <CardDescription>
            {stack.length ? "What this project uses." : "Add items under Tech stack first, then tick them here."}
          </CardDescription>
        </CardHeader>
        {stack.length > 0 && (
          <CardContent>
            <input type="hidden" name="stack_ids" value={JSON.stringify(stackIds)} />
            <FieldSet>
              <FieldLegend variant="label" className="sr-only">
                Tech stack
              </FieldLegend>
              <div className="grid gap-3 sm:grid-cols-3">
                {stack.map((item) => (
                  <Field key={item.id} orientation="horizontal">
                    <Checkbox
                      id={`stack-${item.id}`}
                      checked={stackIds.includes(item.id)}
                      onCheckedChange={(checked) =>
                        setStackIds((ids) => (checked ? [...ids, item.id] : ids.filter((x) => x !== item.id)))
                      }
                    />
                    <FieldLabel htmlFor={`stack-${item.id}`} className="font-normal">
                      {item.name}
                    </FieldLabel>
                  </Field>
                ))}
              </div>
            </FieldSet>
          </CardContent>
        )}
        {stack.length === 0 && <input type="hidden" name="stack_ids" value="[]" />}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Visibility</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="published">Published</FieldLabel>
                <FieldDescription>Drafts are only visible here.</FieldDescription>
              </FieldContent>
              <Switch id="published" name="published" defaultChecked={project?.published ?? false} />
            </Field>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="featured">Featured</FieldLabel>
                <FieldDescription>Show in the main showcase.</FieldDescription>
              </FieldContent>
              <Switch id="featured" name="featured" defaultChecked={project?.featured ?? false} />
            </Field>
            <Field className="max-w-40">
              <FieldLabel htmlFor="sort_order">Sort order</FieldLabel>
              <Input id="sort_order" name="sort_order" type="number" defaultValue={project?.sort_order ?? 0} />
              <FieldDescription>Lower comes first.</FieldDescription>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end">
          <SubmitButton>{project ? "Save project" : "Create project"}</SubmitButton>
        </CardFooter>
      </Card>
    </form>
  );
}
