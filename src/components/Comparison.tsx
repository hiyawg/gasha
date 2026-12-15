import type { Feature, Lang } from "@/lib/catalog";
import { birr } from "@/lib/format";
import { t } from "@/lib/i18n";
import type { Product } from "@/lib/queries";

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

export function ComparisonTable({ features, products, lang }: { features: Feature[]; products: Priced[]; lang: Lang }) {
  const score = (p: Priced) => features.filter((f) => Number(p.features[f.key] ?? 0) === bestOf(f, products)).length;
  const mostCover = products.reduce((a, b) => (score(b) > score(a) ? b : a), products[0]);
  const name = (p: Priced) => (lang === "am" ? p.insurer_name_am : p.insurer_name);

  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-card">
      <table className="w-full min-w-[720px] border-collapse text-[15px]">
        <thead>
          <tr className="align-top">
            <th className="sticky left-0 z-10 w-64 bg-card p-3 text-left font-normal text-ink-soft">{t("ranking", lang)}</th>
            {products.map((p, i) => (
              <th key={p.id} className="border-l border-line p-3 text-left">
                <label className="flex cursor-pointer items-start gap-2">
                  <input type="checkbox" name="product" value={p.id} defaultChecked className="mt-1.5" />
                  <span>
                    <span className="block font-semibold">{name(p)}</span>
                    <span className="block text-sm font-normal text-ink-soft">{lang === "am" ? p.name_am : p.name}</span>
                  </span>
                </label>
                <div className="mt-2 flex flex-wrap gap-1 text-xs font-semibold">
                  {i === 0 && <span className="rounded bg-teal-soft px-1.5 py-0.5 text-teal">{t("cheapest", lang)}</span>}
                  {p.id === mostCover.id && <span className="rounded bg-accent-soft px-1.5 py-0.5 text-accent">{t("bestCover", lang)}</span>}
                </div>
              </th>
            ))}
          </tr>
          <tr className="bg-paper">
            <th className="sticky left-0 z-10 bg-paper p-3 text-left font-semibold">{t("yearlyPremium", lang)}</th>
            {products.map((p) => (
              <td key={p.id} className="tabular border-l border-line p-3 text-lg font-bold">
                {birr(p.premium, lang)}
              </td>
            ))}
          </tr>
        </thead>
        <tbody>
          {features.map((f) => {
            const best = bestOf(f, products);
            return (
              <tr key={f.key} className="border-t border-line align-top">
                <th className="sticky left-0 z-10 bg-card p-3 text-left font-normal">
                  <span className="block font-semibold">{f.label[lang]}</span>
                  <span className="block text-sm text-ink-soft">{f.help[lang]}</span>
                </th>
                {products.map((p) => {
                  const v = p.features[f.key];
                  const gap = isGap(f, v);
                  const top = !gap && Number(v ?? 0) === best && new Set(products.map((x) => Number(x.features[f.key] ?? 0))).size > 1;
                  return (
                    <td key={p.id} className={`tabular border-l border-line p-3 ${gap ? "bg-bad-soft text-bad" : ""} ${top ? "font-semibold text-good" : ""}`}>
                      {show(f, v, lang)}
                    </td>
                  );
                })}
              </tr>
            );
          })}
          <tr className="border-t border-line align-top">
            <th className="sticky left-0 z-10 bg-card p-3 text-left font-semibold">{t("exclusions", lang)}</th>
            {products.map((p) => (
              <td key={p.id} className="border-l border-line p-3 text-sm">
                <ul className="list-disc space-y-1 pl-4">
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
