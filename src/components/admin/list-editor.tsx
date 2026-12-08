"use client";

import { useState } from "react";
import { PlusIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Column = { key: string; label: string; placeholder?: string; className?: string };
type Row = { id: number; values: Record<string, string> };

let nextId = 0;
const toRows = (items: Record<string, string>[]) => items.map((values) => ({ id: nextId++, values }));

// Editable list of small records (highlights, social links, features).
// Submits JSON in a hidden input. With `asStrings` and one column it
// submits string[] instead of objects.
export function ListEditor({
  name,
  columns,
  defaultValue = [],
  addLabel = "Add",
  asStrings = false,
}: {
  name: string;
  columns: Column[];
  defaultValue?: Record<string, string>[] | string[];
  addLabel?: string;
  asStrings?: boolean;
}) {
  const initial = asStrings
    ? (defaultValue as string[]).map((v) => ({ [columns[0].key]: v }))
    : (defaultValue as Record<string, string>[]);
  const [rows, setRows] = useState<Row[]>(() => toRows(initial));

  const serialized = asStrings
    ? rows.map((r) => r.values[columns[0].key] ?? "")
    : rows.map((r) => Object.fromEntries(columns.map((c) => [c.key, r.values[c.key] ?? ""])));

  const update = (id: number, key: string, value: string) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, values: { ...r.values, [key]: value } } : r)));

  return (
    <div className="flex flex-col gap-2">
      <input type="hidden" name={name} value={JSON.stringify(serialized)} />
      {rows.map((row) => (
        <div key={row.id} className="flex items-center gap-2">
          {columns.map((col) => (
            <Input
              key={col.key}
              aria-label={col.label}
              placeholder={col.placeholder ?? col.label}
              value={row.values[col.key] ?? ""}
              onChange={(e) => update(row.id, col.key, e.target.value)}
              className={col.className ?? "flex-1"}
            />
          ))}
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Remove row" onClick={() => setRows((rs) => rs.filter((r) => r.id !== row.id))}>
            <XIcon />
          </Button>
        </div>
      ))}
      <div>
        <Button type="button" variant="outline" size="sm" onClick={() => setRows((rs) => [...rs, { id: nextId++, values: {} }])}>
          <PlusIcon data-icon="inline-start" />
          {addLabel}
        </Button>
      </div>
    </div>
  );
}
