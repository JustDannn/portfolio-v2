"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImageIcon, UploadIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { mediaUrl } from "@/lib/cms/media";
import { IMAGE_PICKER_ACCEPT, uploadImage } from "./upload";

// Single image. Submits the storage path in a hidden input called `name`.
export function ImageUpload({
  id,
  name,
  folder,
  defaultValue,
  aspect = "aspect-video",
}: {
  id?: string;
  name: string;
  folder: string;
  defaultValue?: string | null;
  aspect?: string;
}) {
  const [path, setPath] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const url = mediaUrl(path);

  async function onPick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    const result = await uploadImage(file, folder);
    setBusy(false);
    if (result.error) toast.add({ title: "Upload failed", description: result.error, type: "error" });
    else if (result.path) {
      setPath(result.path);
      if (result.note) toast.add({ title: "Image compressed", description: result.note, type: "info" });
    }
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div className="flex flex-col gap-2">
      <input type="hidden" name={name} value={path} />
      <div className={`relative w-full max-w-sm overflow-hidden rounded-lg border bg-muted ${aspect}`}>
        {url ? (
          <Image src={url} alt="" fill sizes="384px" className="object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <ImageIcon />
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <Button id={id} type="button" variant="outline" size="sm" disabled={busy} onClick={() => fileRef.current?.click()}>
          {busy ? <Spinner data-icon="inline-start" /> : <UploadIcon data-icon="inline-start" />}
          {path ? "Replace" : "Upload"}
        </Button>
        {path && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setPath("")}>
            <XIcon data-icon="inline-start" />
            Remove
          </Button>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept={IMAGE_PICKER_ACCEPT}
        hidden
        onChange={(e) => onPick(e.target.files?.[0])}
      />
    </div>
  );
}
