"use client";

import { useState } from "react";
import { BUSINESS_LINES, type Lang } from "@/lib/catalog";

export function BusinessLines({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState<Record<string, boolean>>({ fleet: true, group_health: true });
  const am = lang === "am";

  return (
    <div className="grid gap-2">
      {BUSINESS_LINES.map((l) => (
        <fieldset key={l.key} className={`rounded border ${open[l.key] ? "border-brand" : "border-line"}`}>
          <label className={`flex cursor-pointer items-center gap-3 px-3 py-2.5 ${open[l.key] ? "bg-brand-soft/60" : "hover:bg-[#f8fafc]"}`}>
            <input
              type="checkbox"
              name={`line:${l.key}`}
              checked={!!open[l.key]}
              onChange={(e) => setOpen((o) => ({ ...o, [l.key]: e.target.checked }))}
            />
            <span className="font-semibold">{l.label[lang]}</span>
          </label>
          {open[l.key] && (
            <div className="grid gap-3 border-t border-line px-3 py-3 sm:grid-cols-3">
              {l.fields.map((f) => (
                <label key={f.key} className="block">
                  <span className="field-label">
                    {f.label[lang]}
                    {f.type === "money" && (am ? " (ብር)" : " (ETB)")}
                  </span>
                  <input name={`${l.key}:${f.key}`} inputMode={f.type === "text" ? "text" : "numeric"} />
                </label>
              ))}
              {l.csv && (
                <label className="block sm:col-span-3">
                  <span className="field-label">
                    {l.csv.label[lang]} · {am ? "ከኤክሴል ገልብጠው ይለጥፉ። አምዶች፦" : "copy from Excel and paste. Columns:"} <code className="text-ink">{l.csv.columns}</code>
                  </span>
                  <textarea name={`${l.key}:csv`} rows={4} className="font-mono text-[13px]" />
                </label>
              )}
              <label className="block sm:col-span-3">
                <span className="field-label">{am ? "ተጨማሪ መረጃ (አማራጭ)" : "Anything else insurers should know (optional)"}</span>
                <input name={`${l.key}:notes`} />
              </label>
            </div>
          )}
        </fieldset>
      ))}
    </div>
  );
}
