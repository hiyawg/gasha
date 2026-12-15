"use client";

import { useState } from "react";
import { BUSINESS_LINES, type Lang } from "@/lib/catalog";

export function BusinessLines({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState<Record<string, boolean>>({ fleet: true, group_health: true });
  const am = lang === "am";

  return (
    <div className="grid gap-3">
      {BUSINESS_LINES.map((l) => (
        <fieldset key={l.key} className={`rounded-lg border bg-card p-4 ${open[l.key] ? "border-teal" : "border-line"}`}>
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              name={`line:${l.key}`}
              checked={!!open[l.key]}
              onChange={(e) => setOpen((o) => ({ ...o, [l.key]: e.target.checked }))}
            />
            <span className="text-lg font-semibold">{l.label[lang]}</span>
          </label>
          {open[l.key] && (
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {l.fields.map((f) => (
                <label key={f.key} className="block">
                  <span className="mb-1 block text-sm font-semibold">
                    {f.label[lang]}
                    {f.type === "money" && (am ? " (ብር)" : " (ETB)")}
                  </span>
                  <input name={`${l.key}:${f.key}`} inputMode={f.type === "text" ? "text" : "numeric"} />
                </label>
              ))}
              {l.csv && (
                <label className="block sm:col-span-3">
                  <span className="mb-1 block text-sm font-semibold">{l.csv.label[lang]}</span>
                  <span className="mb-1 block text-sm text-ink-soft">
                    {am ? "ከኤክሴል ገልብጠው ይለጥፉ። አምዶች፦ " : "Copy from Excel and paste. Columns: "}
                    <code>{l.csv.columns}</code>
                  </span>
                  <textarea name={`${l.key}:csv`} rows={4} className="font-mono text-sm" />
                </label>
              )}
              <label className="block sm:col-span-3">
                <span className="mb-1 block text-sm font-semibold">{am ? "ተጨማሪ መረጃ (አማራጭ)" : "Anything else insurers should know (optional)"}</span>
                <input name={`${l.key}:notes`} />
              </label>
            </div>
          )}
        </fieldset>
      ))}
    </div>
  );
}
