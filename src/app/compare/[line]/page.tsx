import Link from "next/link";
import { notFound } from "next/navigation";
import { RETAIL_LINES, isRetailLine } from "@/lib/catalog";
import { birr } from "@/lib/format";
import { getLang, t } from "@/lib/i18n";
import type { HealthInput, MotorInput, VehicleUse } from "@/lib/pricing";
import { priceProduct, productsForLine } from "@/lib/queries";
import { ComparisonTable, tradeoffs } from "@/components/Comparison";
import { ContactFields } from "@/components/ContactFields";
import { requestRetailQuotes } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/ActionForm";

type Search = Record<string, string | undefined>;

function num(v: string | undefined, fallback: number, min: number, max: number) {
  const n = Number(String(v ?? "").replace(/,/g, ""));
  return Number.isFinite(n) && v ? Math.min(max, Math.max(min, n)) : fallback;
}

function motorInput(s: Search): MotorInput {
  const use = (["private", "commercial", "taxi"] as const).includes(s.use as VehicleUse) ? (s.use as VehicleUse) : "private";
  return { value: num(s.value, 1_500_000, 50_000, 100_000_000), year: num(s.year, 2018, 1980, new Date().getFullYear()), use };
}

function healthInput(s: Search): HealthInput {
  return {
    age: num(s.age, 32, 0, 100),
    partnerAge: s.partnerAge ? num(s.partnerAge, 30, 0, 100) : null,
    children: num(s.children, 0, 0, 10),
  };
}

export default async function ComparePage({ params, searchParams }: { params: Promise<{ line: string }>; searchParams: Promise<Search> }) {
  const { line } = await params;
  if (!isRetailLine(line)) notFound();
  const s = await searchParams;
  const lang = await getLang();
  const spec = RETAIL_LINES[line];
  const input = line === "motor" ? motorInput(s) : healthInput(s);

  const products = (await productsForLine(line))
    .map((p) => ({ ...p, premium: priceProduct(p, input) }))
    .sort((a, b) => a.premium - b.premium);
  const gaps = tradeoffs(spec.features, products, lang);
  const am = lang === "am";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2 text-sm">
        {(["motor", "health"] as const).map((l) => (
          <Link
            key={l}
            href={`/compare/${l}`}
            className={`rounded-full border px-3 py-1 ${l === line ? "border-teal bg-teal text-white" : "border-line bg-card hover:border-teal"}`}
          >
            {l === "motor" ? t("compareCar", lang) : t("compareHealth", lang)}
          </Link>
        ))}
      </div>

      <section className="max-w-3xl space-y-2">
        <h1 className="text-3xl font-bold">{spec.title[lang]}</h1>
        <p className="text-ink-soft">{spec.blurb[lang]}</p>
      </section>

      <form className="grid items-end gap-4 rounded-lg border border-line bg-card p-4 sm:grid-cols-4">
        {line === "motor" ? (
          <>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">{am ? "የመኪናው ዋጋ (ብር)" : "Car's value (ETB)"}</span>
              <input name="value" inputMode="numeric" defaultValue={(input as MotorInput).value.toLocaleString("en-US")} />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">{am ? "የተሠራበት ዓመት (እ.ኤ.አ)" : "Year made"}</span>
              <input name="year" type="number" defaultValue={(input as MotorInput).year} />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">{am ? "አገልግሎት" : "Used for"}</span>
              <select name="use" defaultValue={(input as MotorInput).use}>
                <option value="private">{am ? "የግል" : "Private"}</option>
                <option value="commercial">{am ? "ንግድ / ዕቃ ማጓጓዣ" : "Business / goods"}</option>
                <option value="taxi">{am ? "ታክሲ ወይም ራይድ" : "Taxi or ride-hailing"}</option>
              </select>
            </label>
          </>
        ) : (
          <>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">{am ? "የእርስዎ ዕድሜ" : "Your age"}</span>
              <input name="age" type="number" defaultValue={(input as HealthInput).age} />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">{am ? "የትዳር አጋር ዕድሜ (ካለ)" : "Partner's age (if any)"}</span>
              <input name="partnerAge" type="number" defaultValue={(input as HealthInput).partnerAge ?? ""} />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">{am ? "ልጆች" : "Children"}</span>
              <input name="children" type="number" min={0} max={10} defaultValue={(input as HealthInput).children} />
            </label>
          </>
        )}
        <button className="rounded-md bg-ink px-4 py-2.5 font-semibold text-white hover:bg-teal">{t("showPrices", lang)}</button>
      </form>

      {gaps.length > 0 && (
        <section className="rounded-lg border border-accent/40 bg-accent-soft/50 p-4">
          <h2 className="mb-1 text-lg font-bold">{t("tradeoffs", lang)}</h2>
          <p className="mb-3 text-sm text-ink-soft">
            {am
              ? `${products[0].insurer_name_am} በ${birr(products[0].premium, lang)} ዝቅተኛው ነው። ከሌሎቹ ጋር ሲነፃፀር፦`
              : `${products[0].insurer_name} is cheapest at ${birr(products[0].premium, lang)}. Compared with the others:`}
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {gaps.map((g) => (
              <li key={g.feature.key} className="rounded border border-line bg-card p-3 text-sm">
                <span className="block font-semibold">{g.feature.label[lang]}</span>
                <span className="text-bad">{g.cheapest}</span>
                {am ? " ፤ " : " here, vs "}
                <span className="text-good">{g.other}</span>
                {am ? ` በ${g.who.insurer_name_am} (በዓመት ${birr(g.extra, lang)} ተጨማሪ)` : ` at ${g.who.insurer_name} (${birr(g.extra, lang)} more a year)`}
              </li>
            ))}
          </ul>
        </section>
      )}

      <ActionForm action={requestRetailQuotes} className="space-y-6">
        <input type="hidden" name="line" value={line} />
        <input type="hidden" name="details" value={JSON.stringify(input)} />
        <ComparisonTable features={spec.features} products={products} lang={lang} />
        <p className="text-sm text-ink-soft">{t("estimateNote", lang)}</p>

        <section className="space-y-4 rounded-lg border border-line bg-card p-5">
          <div>
            <h2 className="text-xl font-bold">{t("askQuotes", lang)}</h2>
            <p className="text-sm text-ink-soft">
              {am
                ? "ከላይ የተመረጡት ድርጅቶች በ48 ሰዓት ውስጥ ይፋዊ ዋጋ ይልካሉ። እያንዳንዱን መልስ በአንድ ገጽ ይከታተሉ።"
                : "The insurers ticked above reply with an official quote within 48 hours. You follow every reply on one page."}
            </p>
          </div>
          <ContactFields lang={lang} />
          <SubmitButton label={t("send", lang)} pendingLabel={am ? "በመላክ ላይ…" : "Sending…"} />
        </section>
      </ActionForm>
    </div>
  );
}
