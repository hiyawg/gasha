import type { Feature, Lang } from "@/lib/catalog";
import { birr } from "@/lib/format";
import { t } from "@/lib/i18n";
import type { Product } from "@/lib/queries";
import { Badge, Icon } from "./ui";

export type Priced = Product & { premium: number };

function show(f: Feature, v: number | boolean | undefined, lang: Lang) {
  if (v === undefined) return "—";
  if (f.kind === "bool") return v ? t("yes", lang) : t("no", lang);
  if (f.kind === "money") return v === 0 ? t("notCovered", lang) : birr(v as number, lang);
  if (f.kind === "percent") return `${v}%`;
  return `${v}${f.unit ? " " + f.unit[lang] : ""}`;
}

// The best value on a feature across the products shown.
function bestOf(f: Feature, products: Priced[]) {
  const vals = products.map((p) => Number(p.features[f.key] ?? 0));
  return f.better === "higher" ? Math.max(...vals) : Math.min(...vals);
}

function isGap(f: Feature, v: number | boolean | undefined) {
  if (f.kind === "bool") return f.better === "higher" ? !v : !!v;
  return f.kind === "money" && f.better === "higher" && v === 0;
}

export function tradeoffs(features: Feature[], products: Priced[], lang: Lang) {
  const [cheapest, ...rest] = products;
  if (!cheapest || rest.length === 0) return [];
  return features.flatMap((f) => {
    const best = bestOf(f, rest);
    const mine = Number(cheapest.features[f.key] ?? 0);
    const worse = f.better === "higher" ? mine < best : mine > best;
    if (!worse) return [];
    const who = rest.find((p) => Number(p.features[f.key] ?? 0) === best)!;
    return [{ feature: f, cheapest: show(f, cheapest.features[f.key], lang), other: show(f, who.features[f.key], lang), who, extra: who.premium - cheapest.premium }];
  });
}

export function ComparisonTable({ features, products, lang, highlight = [] }: { features: Feature[]; products: Priced[]; lang: Lang; highlight?: string[] }) {
  const score = (p: Priced) => features.filter((f) => Number(p.features[f.key] ?? 0) === bestOf(f, products)).length;
  const mostCover = products.reduce((a, b) => (score(b) > score(a) ? b : a), products[0]);
  const name = (p: Priced) => (lang === "am" ? p.insurer_name_am : p.insurer_name);
  const am = lang === "am";

  return (
    <div className="overflow-x-auto border-t border-line">
      <table className="data-table min-w-[760px] text-[14px]">
        <thead>
          <tr>
            <th className="sticky left-0 z-10 w-60 bg-[#f8f9fb]">{am ? "ሽፋን" : "Cover"}</th>
            {products.map((p) => (
              <th key={p.id} className="border-l border-line normal-case! tracking-normal!">
                <label className="flex cursor-pointer items-start gap-2">
                  <input type="checkbox" name="product" value={p.id} defaultChecked className="mt-0.5" aria-label={`${am ? "ይጠየቅ" : "Ask"} ${name(p)}`} />
                  <span className="min-w-0">
                    <span className="block text-[14px] font-bold text-ink">{name(p)}</span>
                    <span className="block text-xs font-normal">{am ? p.name_am : p.name}</span>
                  </span>
                </label>
                <span className="mt-2 flex flex-wrap gap-1">
                  {p.id === products[0].id && <Badge tone="success">{t("cheapest", lang)}</Badge>}
                  {p.id === mostCover.id && <Badge tone="brand">{t("bestCover", lang)}</Badge>}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="bg-brand-soft/50">
            <td className="sticky left-0 z-10 bg-[#f1f6fd] font-bold">{t("yearlyPremium", lang)}</td>
            {products.map((p) => (
              <td key={p.id} className="tabular border-l border-line text-[17px] font-bold whitespace-nowrap text-navy">
                {birr(p.premium, lang)}
              </td>
            ))}
          </tr>
          {features.map((f) => {
            const best = bestOf(f, products);
            const varies = new Set(products.map((x) => Number(x.features[f.key] ?? 0))).size > 1;
            return (
              <tr key={f.key}>
                <td className={`sticky left-0 z-10 ${highlight.includes(f.key) ? "bg-brand-soft" : "bg-card"}`}>
                  {highlight.includes(f.key) && (
                    <span className="mb-1 block">
                      <Badge tone="brand">{am ? "ለእርስዎ አስፈላጊ" : "Important to you"}</Badge>
                    </span>
                  )}
                  <span className="block font-semibold">{f.label[lang]}</span>
                  <span className="block text-xs text-ink-soft">{f.help[lang]}</span>
                </td>
                {products.map((p) => {
                  const v = p.features[f.key];
                  const gap = isGap(f, v);
                  const top = !gap && varies && Number(v ?? 0) === best;
                  return (
                    <td key={p.id} className={`tabular border-l border-line ${gap ? "bg-error-soft/70 text-error" : ""} ${top ? "font-semibold text-success" : ""}`}>
                      <span className="inline-flex items-center gap-1">
                        {top && <Icon name="check" className="h-3.5 w-3.5" />}
                        {show(f, v, lang)}
                      </span>
                    </td>
                  );
                })}
              </tr>
            );
          })}
          <tr>
            <td className="sticky left-0 z-10 bg-card font-semibold">{t("exclusions", lang)}</td>
            {products.map((p) => (
              <td key={p.id} className="border-l border-line text-xs">
                <ul className="list-disc space-y-1 pl-4 text-ink-soft">
                  {p.exclusions.map((e) => (
                    <li key={e.en}>{e[lang]}</li>
                  ))}
                </ul>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
