import { BUSINESS_LINES, RETAIL_LINES, isRetailLine, type Lang } from "./catalog";
import { birr } from "./format";
import type { Item } from "./queries";

export function lineName(line: string, lang: Lang) {
  if (isRetailLine(line)) return RETAIL_LINES[line].title[lang];
  return BUSINESS_LINES.find((l) => l.key === line)?.label[lang] ?? line;
}

// One-line summary of what the customer asked for, shown to them and to insurers.
export function itemFacts(item: Item, lang: Lang): string[] {
  const d = item.details;
  const am = lang === "am";
  if (item.line === "motor") {
    const use = { private: am ? "የግል" : "private", commercial: am ? "ንግድ" : "business", taxi: am ? "ታክሲ / ራይድ" : "taxi / ride-hailing" }[d.use as string];
    return [am ? `ዋጋ ${birr(d.value as number, lang)}` : `Value ${birr(d.value as number, lang)}`, am ? `የተሠራበት ${d.year}` : `Made ${d.year}`, use ?? ""];
  }
  if (item.line === "health") {
    const facts = [am ? `ዕድሜ ${d.age}` : `Age ${d.age}`];
    if (d.partnerAge != null) facts.push(am ? `አጋር ${d.partnerAge}` : `Partner ${d.partnerAge}`);
    if (d.children) facts.push(am ? `${d.children} ልጆች` : `${d.children} children`);
    return facts;
  }
  const spec = BUSINESS_LINES.find((l) => l.key === item.line);
  const facts: string[] = [];
  for (const f of spec?.fields ?? []) {
    const v = d[f.key];
    if (v === undefined) continue;
    facts.push(`${f.label[lang]}: ${f.type === "money" ? birr(v as number, lang) : String(v)}`);
  }
  if (Array.isArray(d.rows)) facts.push(am ? `${d.rows.length} መስመሮች ተያይዘዋል` : `${d.rows.length} rows attached`);
  if (d.notes) facts.push(String(d.notes));
  return facts;
}
