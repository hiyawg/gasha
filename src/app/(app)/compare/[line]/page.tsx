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
import { Alert, Badge, ButtonGroup, Card, Highlights, PageHeader } from "@/components/ui";
import { ContactPrefill } from "@/components/ContactPrefill";

type Search = Record<string, string | undefined>;

function num(v: string | undefined, fallback: number, min: number, max: number) {
  const n = Number(String(v ?? "").replace(/,/g, ""));
  return Number.isFinite(n) && v ? Math.min(max, Math.max(min, n)) : fallback;
}

function motorInput(s: Search): MotorInput {
  const use = (["private", "commercial", "taxi"] as const).includes(s.use as VehicleUse) ? (s.use as VehicleUse) : "private";
  return { value: num(s.value, 1_500_000, 50_000, 100_000_000), year: num(s.year, 2018, 1980, new Date().getFullYear()), use };
}

// Extra answers from the step-by-step quote. They don't change the estimate,
// but insurers see them with the request.
const EXTRA_KEYS = { motor: ["city", "type", "make", "model", "driverAge", "licence", "claims"], health: ["city", "who", "priorities"] } as const;

function extras(line: "motor" | "health", s: Search) {
  const out: Record<string, string> = {};
  for (const k of EXTRA_KEYS[line]) {
    const v = s[k]?.trim();
    if (v) out[k] = v.slice(0, 60);
  }
  return out;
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
  const answers = extras(line, s);
  const fromQuote = s.from === "quote";
  const priorities = (answers.priorities ?? "").split(",").map((p) => (p === "outpatient" ? "outpatient_limit" : p));

  const products = (await productsForLine(line)).map((p) => ({ ...p, premium: priceProduct(p, input) })).sort((a, b) => a.premium - b.premium);
  const gaps = tradeoffs(spec.features, products, lang);
  const am = lang === "am";
  const cheapest = products[0];
  const dearest = products[products.length - 1];

  return (
    <>
      <PageHeader
        icon={line === "motor" ? "car" : "heart"}
        color={line === "motor" ? "brand" : "rose"}
        eyebrow={am ? "አወዳድር" : "Compare"}
        title={spec.title[lang]}
        description={spec.blurb[lang]}
        actions={
          <>
          <ButtonGroup>
            <Link href={`/quote/${line}`} className="btn">
              {fromQuote ? (am ? "መልሶችን ቀይር" : "Edit answers") : am ? "ደረጃ በደረጃ ይመልሱ" : "Answer step by step"}
            </Link>
          </ButtonGroup>
          <div className="inline-flex rounded border border-line-strong" role="group">
            {(["motor", "health"] as const).map((l, i) => (
              <Link
                key={l}
                href={`/compare/${l}`}
                aria-current={l === line ? "page" : undefined}
                className={`flex h-9 items-center px-4 font-semibold ${i ? "border-l border-line-strong" : ""} ${l === line ? "bg-brand text-white" : "bg-card text-brand hover:bg-[#f4f6f9]"}`}
              >
                {l === "motor" ? (am ? "መኪና" : "Car") : am ? "ጤና" : "Health"}
              </Link>
            ))}
          </div>
          </>
        }
      >
        <Highlights
          items={[
            { label: am ? "የተወዳደሩ ምርቶች" : "Products compared", value: products.length },
            { label: am ? "ዝቅተኛ ግምት" : "Lowest estimate", value: birr(cheapest.premium, lang) },
            { label: am ? "ከፍተኛ ግምት" : "Highest estimate", value: birr(dearest.premium, lang) },
            { label: am ? "ደረጃ" : "Ranking", value: am ? "በዋጋ፣ ማስታወቂያ የለም" : "By price, no paid placement" },
          ]}
        />
      </PageHeader>

      {fromQuote && (
        <Alert tone="success" title={am ? "ንፅፅርዎ ዝግጁ ነው" : "Your comparison is ready"}>
          {am
            ? "ከመልሶችዎ የተሰላ። የሚፈልጓቸውን ድርጅቶች በሰንጠረዡ ላይ ይምረጡና ከታች ዋጋ ይጠይቁ፤ ስምዎና ስልክዎ ቀድመው ተሞልተዋል።"
            : "Built from your answers. Tick the insurers you like in the table and ask them for a quote below. Your name and phone are already filled in."}
        </Alert>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Card title={am ? "የእርስዎ መረጃ" : "Your details"} icon="list" className="lg:sticky lg:top-28">
          <form className="grid gap-3">
            {Object.entries(answers).map(([k, v]) => (
              <input key={k} type="hidden" name={k} value={v} />
            ))}
            {fromQuote && <input type="hidden" name="from" value="quote" />}
            {line === "motor" ? (
              <>
                <label className="block">
                  <span className="field-label">{am ? "የመኪናው ዋጋ (ብር)" : "Car's value (ETB)"}</span>
                  <input name="value" inputMode="numeric" defaultValue={(input as MotorInput).value.toLocaleString("en-US")} />
                </label>
                <label className="block">
                  <span className="field-label">{am ? "የተሠራበት ዓመት (እ.ኤ.አ)" : "Year made"}</span>
                  <input name="year" type="number" defaultValue={(input as MotorInput).year} />
                </label>
                <label className="block">
                  <span className="field-label">{am ? "አገልግሎት" : "Used for"}</span>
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
                  <span className="field-label">{am ? "የእርስዎ ዕድሜ" : "Your age"}</span>
                  <input name="age" type="number" defaultValue={(input as HealthInput).age} />
                </label>
                <label className="block">
                  <span className="field-label">{am ? "የትዳር አጋር ዕድሜ (ካለ)" : "Partner's age (if any)"}</span>
                  <input name="partnerAge" type="number" defaultValue={(input as HealthInput).partnerAge ?? ""} />
                </label>
                <label className="block">
                  <span className="field-label">{am ? "ልጆች" : "Children"}</span>
                  <input name="children" type="number" min={0} max={10} defaultValue={(input as HealthInput).children} />
                </label>
              </>
            )}
            <button className="btn btn-brand mt-1 w-full">{t("showPrices", lang)}</button>
          </form>
        </Card>

        <div className="grid min-w-0 gap-4">
          {gaps.length > 0 && (
            <Card
              title={t("tradeoffs", lang)}
              icon="alert"
              color="orange"
              actions={<Badge tone="warning">{am ? `${gaps.length} ልዩነቶች` : `${gaps.length} differences`}</Badge>}
            >
              <p className="mb-3 text-ink-soft">
                {am
                  ? `${cheapest.insurer_name_am} በ${birr(cheapest.premium, lang)} ዝቅተኛው ነው። ከሌሎቹ ጋር ሲነፃፀር፦`
                  : `${cheapest.insurer_name} is cheapest at ${birr(cheapest.premium, lang)}. Compared with the others:`}
              </p>
              <ul className="grid gap-2 md:grid-cols-2">
                {gaps.map((g) => (
                  <li key={g.feature.key} className="rounded border border-line bg-[#fafbfc] px-3 py-2">
                    <span className="block font-semibold">{g.feature.label[lang]}</span>
                    <span className="text-error">{g.cheapest}</span>
                    {am ? " ፤ " : " here, vs "}
                    <span className="font-semibold text-success">{g.other}</span>
                    <span className="text-ink-soft">
                      {am ? ` በ${g.who.insurer_name_am} (+${birr(g.extra, lang)}/ዓመት)` : ` at ${g.who.insurer_name} (+${birr(g.extra, lang)}/yr)`}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <ActionForm action={requestRetailQuotes} id="request-form" className="grid gap-4">
            <input type="hidden" name="line" value={line} />
            <input type="hidden" name="details" value={JSON.stringify({ ...input, ...answers })} />
            <ContactPrefill formId="request-form" />
            <Card
              className="scroll-mt-28"
              title={am ? "ጎን ለጎን ንፅፅር" : "Side-by-side comparison"}
              icon="chart"
              color="teal"
              actions={<span className="text-xs text-ink-soft">{t("ranking", lang)}</span>}
              flush
              footer={<span className="text-ink-soft">{t("estimateNote", lang)}</span>}
            >
              <ComparisonTable features={spec.features} products={products} lang={lang} highlight={priorities} />
            </Card>

            <Card title={t("askQuotes", lang)} icon="send" color="violet">
              <p className="mb-4 text-ink-soft">
                {am
                  ? "በሰንጠረዡ ላይ ምልክት የተደረገባቸው ድርጅቶች በ48 ሰዓት ውስጥ ይፋዊ ዋጋ ይልካሉ። እያንዳንዱን መልስ በአንድ ገጽ ይከታተሉ።"
                  : "The insurers ticked in the table reply with an official quote within 48 hours. You follow every reply on one page."}
              </p>
              <ContactFields lang={lang} />
              <div className="mt-4 flex justify-end">
                <SubmitButton label={t("send", lang)} pendingLabel={am ? "በመላክ ላይ…" : "Sending…"} />
              </div>
            </Card>
          </ActionForm>
        </div>
      </div>
    </>
  );
}
