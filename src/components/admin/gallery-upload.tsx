"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, UploadIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { mediaUrl } from "@/lib/cms/media";
import { IMAGE_PICKER_ACCEPT, uploadImage } from "./upload";

// Several images, in order. Submits a JSON array of storage paths.
export function GalleryUpload({ id, name, folder, defaultValue }: { id?: string; name: string; folder: string; defaultValue?: string[] }) {
  const [paths, setPaths] = useState<string[]>(defaultValue ?? []);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onPick(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    const added: string[] = [];
    let compressed = 0;
    for (const file of Array.from(files)) {
      const result = await uploadImage(file, folder);
      if (result.error) toast.add({ title: "Upload failed", description: result.error, type: "error" });
      else if (result.path) {
        added.push(result.path);
        if (result.note) compressed++;
      }
    }
    if (compressed) toast.add({ title: `Compressed ${compressed} image${compressed > 1 ? "s" : ""} to fit`, type: "info" });
    setBusy(false);
    setPaths((p) => [...p, ...added]);
    if (fileRef.current) fileRef.current.value = "";
  }

  function move(index: number, by: number) {
    setPaths((p) => {
      const next = [...p];
      const [item] = next.splice(index, 1);
      next.splice(index + by, 0, item);
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name={name} value={JSON.stringify(paths)} />
      {paths.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {paths.map((path, i) => (
            <li key={path} className="flex flex-col gap-1">
              <div className="relative aspect-video overflow-hidden rounded-lg border bg-muted">
                <Image src={mediaUrl(path)!} alt="" fill sizes="240px" className="object-cover" />
              </div>
              <div className="flex justify-between">
                <div className="flex">
                  <Button type="button" variant="ghost" size="icon-xs" aria-label="Move earlier" disabled={i === 0} onClick={() => move(i, -1)}>
                    <ArrowLeftIcon />
                  </Button>
                  <Button type="button" variant="ghost" size="icon-xs" aria-label="Move later" disabled={i === paths.length - 1} onClick={() => move(i, 1)}>
                    <ArrowRightIcon />
                  </Button>
                </div>
                <Button type="button" variant="ghost" size="icon-xs" aria-label="Remove image" onClick={() => setPaths((p) => p.filter((x) => x !== path))}>
                  <XIcon />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div>
        <Button id={id} type="button" variant="outline" size="sm" disabled={busy} onClick={() => fileRef.current?.click()}>
          {busy ? <Spinner data-icon="inline-start" /> : <UploadIcon data-icon="inline-start" />}
          Add images
        </Button>
      </div>
      <input ref={fileRef} type="file" multiple accept={IMAGE_PICKER_ACCEPT} hidden onChange={(e) => onPick(e.target.files)} />
    </div>
  );
}
