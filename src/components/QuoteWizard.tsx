"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Lang, RetailLine } from "@/lib/catalog";
import { Icon, IconTile, type IconName } from "./ui";

// One question per screen, compare-site style. Answers about the car or the
// family go to the comparison page in the URL; name and phone stay in this
// browser's sessionStorage and only prefill the request form there.

type T = Record<Lang, string>;
type Opt = { value: string; label: T; hint?: T; icon?: IconName };
type Answers = Record<string, string>;

type Step = {
  id: string;
  title: T;
  help?: T;
  why?: T;
  when?: (a: Answers) => boolean;
} & (
  | { kind: "choice"; field: string; options: Opt[] }
  | { kind: "multi"; field: string; options: Opt[] }
  | { kind: "number"; field: string; placeholder: string; min: number; max: number; money?: boolean; quick?: number[] }
  | { kind: "make" }
  | { kind: "driver" }
  | { kind: "ages" }
  | { kind: "contact" }
);

const CITIES: Opt[] = ["Addis Ababa|አዲስ አበባ", "Adama|አዳማ", "Bahir Dar|ባሕር ዳር", "Hawassa|ሐዋሳ", "Dire Dawa|ድሬ ዳዋ", "Mekelle|መቀሌ", "Gondar|ጎንደር", "Jimma|ጅማ", "Other|ሌላ"].map((c) => {
  const [en, am] = c.split("|");
  return { value: en, label: { en, am } };
});

const MAKES = ["Toyota", "Hyundai", "Suzuki", "Nissan", "Isuzu", "Mitsubishi", "Volkswagen", "Kia", "Other"];

const MOTOR: Step[] = [
  {
    id: "city",
    kind: "choice",
    field: "city",
    title: { en: "Where is the car mainly kept?", am: "መኪናው በዋናነት የት ይቀመጣል?" },
    why: { en: "Insurers price theft and accident risk by city.", am: "ድርጅቶች የስርቆትና የአደጋ ስጋትን በከተማ ይመዝናሉ።" },
    options: CITIES,
  },
  {
    id: "type",
    kind: "choice",
    field: "type",
    title: { en: "What type of vehicle is it?", am: "የተሽከርካሪው ዓይነት ምንድን ነው?" },
    options: [
      { value: "car", label: { en: "Car", am: "አውቶሞቢል" }, hint: { en: "Sedan or hatchback", am: "ሴዳን ወይም ሀችባክ" }, icon: "car" },
      { value: "suv", label: { en: "SUV / 4x4", am: "ኤስዩቪ / 4x4" }, icon: "car" },
      { value: "pickup", label: { en: "Pickup", am: "ፒክአፕ" }, icon: "car" },
      { value: "minibus", label: { en: "Minibus", am: "ሚኒባስ" }, icon: "users" },
      { value: "truck", label: { en: "Truck", am: "የጭነት መኪና" }, icon: "building" },
    ],
  },
  {
    id: "make",
    kind: "make",
    title: { en: "What make and model?", am: "የመኪናው ስሪትና ሞዴል?" },
    why: { en: "Repair and parts costs differ by make and model.", am: "የጥገናና የመለዋወጫ ወጪ በስሪትና በሞዴል ይለያያል።" },
  },
  {
    id: "year",
    kind: "number",
    field: "year",
    title: { en: "What year was it made?", am: "የተሠራበት ዓመት (እ.ኤ.አ)?" },
    help: { en: "As on the libre, in the European calendar.", am: "በሊብሬው ላይ እንዳለው፣ በአውሮፓ አቆጣጠር።" },
    placeholder: "2018",
    min: 1980,
    max: new Date().getFullYear() + 1,
    quick: [2024, 2021, 2018, 2015, 2012],
  },
  {
    id: "value",
    kind: "number",
    field: "value",
    money: true,
    title: { en: "What is the car worth today?", am: "መኪናው ዛሬ ስንት ያወጣል?" },
    help: { en: "Roughly what it would cost to buy the same car now, in birr.", am: "ተመሳሳይ መኪና ዛሬ ለመግዛት የሚያስፈልገው ግምታዊ ዋጋ፣ በብር።" },
    why: { en: "Comprehensive premiums are mostly a percentage of the car's value.", am: "የሙሉ መድን ዓረቦን በአብዛኛው ከመኪናው ዋጋ በመቶኛ ይሰላል።" },
    placeholder: "1,500,000",
    min: 50_000,
    max: 100_000_000,
    quick: [800_000, 1_500_000, 2_500_000, 4_000_000, 6_000_000],
  },
  {
    id: "use",
    kind: "choice",
    field: "use",
    title: { en: "How is the car used?", am: "መኪናው ለምን ይውላል?" },
    why: { en: "A car used for work is on the road more, so it costs more to insure.", am: "ለሥራ የሚውል መኪና በመንገድ ላይ ብዙ ስለሚቆይ የመድን ዋጋው ይጨምራል።" },
    options: [
      { value: "private", label: { en: "Private", am: "የግል" }, hint: { en: "Commuting, family, errands", am: "ለሥራ መመላለስ፣ ለቤተሰብ" } },
      { value: "commercial", label: { en: "Business", am: "ለንግድ" }, hint: { en: "Deliveries, carrying goods", am: "ዕቃ ማጓጓዝ፣ ማድረስ" } },
      { value: "taxi", label: { en: "Taxi or ride-hailing", am: "ታክሲ ወይም ራይድ" }, hint: { en: "Paid passengers", am: "ተሳፋሪዎችን በክፍያ" } },
    ],
  },
  {
    id: "driver",
    kind: "driver",
    title: { en: "About the main driver", am: "ስለ ዋናው አሽከርካሪ" },
    why: { en: "Experience and age help insurers judge accident risk.", am: "ልምድና ዕድሜ ድርጅቶች የአደጋ ስጋትን እንዲመዝኑ ይረዳሉ።" },
  },
  {
    id: "claims",
    kind: "choice",
    field: "claims",
    title: { en: "Any insurance claims in the last 3 years?", am: "ባለፉት 3 ዓመታት የመድን ካሳ ጠይቀዋል?" },
    help: { en: "Answer honestly: the insurer checks before issuing the policy.", am: "በትክክል ይመልሱ፤ ድርጅቱ ፖሊሲ ከማውጣቱ በፊት ያጣራል።" },
    options: [
      { value: "0", label: { en: "No claims", am: "አልጠየቅሁም" }, hint: { en: "You may get a no-claim discount", am: "ካሳ ያለመጠየቅ ቅናሽ ሊያገኙ ይችላሉ" } },
      { value: "1", label: { en: "One claim", am: "አንድ ጊዜ" } },
      { value: "2", label: { en: "Two or more", am: "ሁለትና ከዚያ በላይ" } },
    ],
  },
  { id: "contact", kind: "contact", title: { en: "Where should insurers send your quotes?", am: "ድርጅቶች ዋጋውን የት ይላኩልዎት?" } },
];

const HEALTH: Step[] = [
  {
    id: "who",
    kind: "choice",
    field: "who",
    title: { en: "Who do you want to cover?", am: "ማንን ማስሸፈን ይፈልጋሉ?" },
    options: [
      { value: "me", label: { en: "Just me", am: "እኔን ብቻ" }, icon: "users" },
      { value: "couple", label: { en: "Me and my partner", am: "እኔና የትዳር አጋሬን" }, icon: "users" },
      { value: "parent", label: { en: "Me and my children", am: "እኔና ልጆቼን" }, icon: "users" },
      { value: "family", label: { en: "My whole family", am: "መላ ቤተሰቤን" }, icon: "users" },
    ],
  },
  { id: "ages", kind: "ages", title: { en: "How old are you?", am: "ዕድሜዎ ስንት ነው?" }, why: { en: "Health premiums are set by age band.", am: "የጤና መድን ዓረቦን በዕድሜ ክልል ይወሰናል።" } },
  {
    id: "children",
    kind: "number",
    field: "children",
    when: (a) => a.who === "parent" || a.who === "family",
    title: { en: "How many children?", am: "ስንት ልጆች?" },
    placeholder: "2",
    min: 1,
    max: 10,
    quick: [1, 2, 3, 4],
  },
  { id: "city", kind: "choice", field: "city", title: { en: "Where do you live?", am: "የት ይኖራሉ?" }, why: { en: "Each insurer has a different hospital network in each city.", am: "እያንዳንዱ ድርጅት በየከተማው የተለያየ የሆስፒታል ኔትወርክ አለው።" }, options: CITIES },
  {
    id: "priorities",
    kind: "multi",
    field: "priorities",
    title: { en: "What matters most to you?", am: "ለእርስዎ ዋናው ምንድን ነው?" },
    help: { en: "Choose any. We'll point these out in the comparison.", am: "የፈለጉትን ይምረጡ። በንፅፅሩ ውስጥ እናሳያለን።" },
    options: [
      { value: "maternity", label: { en: "Maternity", am: "የወሊድ" } },
      { value: "chronic", label: { en: "Chronic conditions", am: "ሥር የሰደዱ ሕመሞች" }, hint: { en: "Diabetes, blood pressure", am: "ስኳር፣ ደም ግፊት" } },
      { value: "dental_optical", label: { en: "Dental and eye care", am: "የጥርስና የዓይን ሕክምና" } },
      { value: "abroad", label: { en: "Treatment abroad", am: "በውጭ አገር ሕክምና" } },
      { value: "outpatient", label: { en: "Clinic visits and medicine", am: "የክሊኒክ ጉብኝትና መድኃኒት" } },
    ],
  },
  { id: "contact", kind: "contact", title: { en: "Where should insurers send your quotes?", am: "ድርጅቶች ዋጋውን የት ይላኩልዎት?" } },
];

export const CONTACT_KEY = "gasha-contact";

export function QuoteWizard({ lang, line }: { lang: Lang; line: RetailLine }) {
  const all = line === "motor" ? MOTOR : HEALTH;
  const [answers, setAnswers] = useState<Answers>({});
  const [index, setIndex] = useState(0);
  const [error, setError] = useState("");
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  const am = lang === "am";

  const steps = all.filter((s) => !s.when || s.when(answers));
  const step = steps[Math.min(index, steps.length - 1)];
  const progress = Math.round((index / steps.length) * 100);

  useEffect(() => {
    heading.current?.focus();
  }, [index]);

  const set = (k: string, v: string) => {
    setError("");
    setAnswers((a) => ({ ...a, [k]: v }));
  };

  function valid(): string {
    const a = answers;
    switch (step.kind) {
      case "choice":
        return a[step.field] ? "" : am ? "አንዱን ይምረጡ።" : "Choose one to continue.";
      case "multi":
        return "";
      case "number": {
        const n = Number((a[step.field] ?? "").replace(/,/g, ""));
        if (!a[step.field] || !Number.isFinite(n)) return am ? "ቁጥር ያስገቡ።" : "Enter a number to continue.";
        if (n < step.min || n > step.max) return am ? `በ${step.min.toLocaleString()} እና ${step.max.toLocaleString()} መካከል ያስገቡ።` : `Enter a number between ${step.min.toLocaleString()} and ${step.max.toLocaleString()}.`;
        return "";
      }
      case "make":
        return a.make ? "" : am ? "የመኪናውን ስሪት ይምረጡ።" : "Choose the make to continue.";
      case "driver":
        return a.driverAge && a.licence ? "" : am ? "ሁለቱንም ይምረጡ።" : "Answer both questions to continue.";
      case "ages": {
        const ok = (v?: string) => v && Number(v) >= 0 && Number(v) <= 100;
        if (!ok(a.age)) return am ? "ዕድሜዎን ያስገቡ።" : "Enter your age.";
        if ((a.who === "couple" || a.who === "family") && !ok(a.partnerAge)) return am ? "የአጋርዎን ዕድሜ ያስገቡ።" : "Enter your partner's age.";
        return "";
      }
      case "contact":
        if (!a.name?.trim()) return am ? "ስምዎን ያስገቡ።" : "Enter your name.";
        if ((a.phone ?? "").replace(/\D/g, "").length < 9) return am ? "ስልክ ቁጥርዎን ያስገቡ።" : "Enter your phone number.";
        return "";
    }
  }

  function next() {
    const problem = valid();
    if (problem) return setError(problem);
    if (index < steps.length - 1) return setIndex(index + 1);
    finish();
  }

  function finish() {
    try {
      sessionStorage.setItem(CONTACT_KEY, JSON.stringify({ name: answers.name, phone: answers.phone, city: answers.city }));
    } catch {}
    const q = new URLSearchParams({ from: "quote" });
    const keep = line === "motor" ? ["value", "year", "use", "city", "type", "make", "model", "driverAge", "licence", "claims"] : ["age", "partnerAge", "children", "city", "priorities", "who"];
    for (const k of keep) if (answers[k]) q.set(k, answers[k].replace(/,/g, ""));
    router.push(`/compare/${line}?${q}`);
  }

  // Picking a single answer moves on by itself, like compare sites do.
  function pick(field: string, v: string) {
    set(field, v);
    setTimeout(() => setIndex((i) => Math.min(i + 1, steps.length - 1)), 180);
  }

  const optionCard = (selected: boolean) =>
    `flex w-full items-center gap-3 rounded-md border-2 px-4 py-3 text-left transition-colors ${selected ? "border-brand bg-brand-soft" : "border-line bg-card hover:border-brand/60"}`;

  return (
    <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_300px]">
      <section className="rounded border border-line bg-card shadow-sm">
        <div className="border-b border-line px-5 pt-4 pb-3">
          <div className="mb-2 flex items-center justify-between text-[13px] text-ink-soft">
            <span>{am ? `ደረጃ ${index + 1} ከ${steps.length}` : `Step ${index + 1} of ${steps.length}`}</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[#e4e7eb]" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${Math.max(progress, 4)}%` }} />
          </div>
        </div>

        <form
          className="px-5 py-6 sm:px-8"
          onSubmit={(e) => {
            e.preventDefault();
            next();
          }}
        >
          <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none sm:text-[26px]">
            {step.title[lang]}
          </h1>
          {step.help && <p className="mt-1 text-ink-soft">{step.help[lang]}</p>}

          <div className="mt-6 max-w-2xl">
            {step.kind === "choice" && (
              <div className={`grid gap-2 ${step.options.length > 5 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
                {step.options.map((o) => (
                  <button type="button" key={o.value} onClick={() => pick(step.field, o.value)} className={optionCard(answers[step.field] === o.value)} aria-pressed={answers[step.field] === o.value}>
                    {o.icon && <IconTile name={o.icon} size="sm" color={answers[step.field] === o.value ? "brand" : "navy"} />}
                    <span>
                      <span className="block font-semibold">{o.label[lang]}</span>
                      {o.hint && <span className="block text-[13px] text-ink-soft">{o.hint[lang]}</span>}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {step.kind === "multi" && (
              <div className="grid gap-2 sm:grid-cols-2">
                {step.options.map((o) => {
                  const chosen = (answers[step.field] ?? "").split(",").filter(Boolean);
                  const on = chosen.includes(o.value);
                  return (
                    <button
                      type="button"
                      key={o.value}
                      aria-pressed={on}
                      onClick={() => set(step.field, (on ? chosen.filter((c) => c !== o.value) : [...chosen, o.value]).join(","))}
                      className={optionCard(on)}
                    >
                      <span className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 ${on ? "border-brand bg-brand text-white" : "border-line-strong"}`}>
                        {on && <Icon name="check" className="h-3.5 w-3.5" />}
                      </span>
                      <span>
                        <span className="block font-semibold">{o.label[lang]}</span>
                        {o.hint && <span className="block text-[13px] text-ink-soft">{o.hint[lang]}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {step.kind === "number" && (
              <div className="grid gap-3">
                <label className="block max-w-xs">
                  <span className="sr-only">{step.title[lang]}</span>
                  <span className="relative block">
                    {step.money && <span className="absolute top-1/2 left-3 -translate-y-1/2 font-semibold text-ink-soft">{am ? "ብር" : "ETB"}</span>}
                    <input
                      autoFocus
                      inputMode="numeric"
                      placeholder={step.placeholder}
                      value={answers[step.field] ?? ""}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^\d]/g, "");
                        set(step.field, step.money && raw ? Number(raw).toLocaleString("en-US") : raw);
                      }}
                      className={`h-12! text-lg! ${step.money ? "pl-12!" : ""}`}
                    />
                  </span>
                </label>
                {step.quick && (
                  <div className="flex flex-wrap gap-2">
                    {step.quick.map((n) => (
                      <button
                        type="button"
                        key={n}
                        onClick={() => set(step.field, step.money ? n.toLocaleString("en-US") : String(n))}
                        className="rounded-full border border-line-strong px-3 py-1 text-[13px] hover:border-brand hover:text-brand"
                      >
                        {step.money ? n.toLocaleString("en-US") : n}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {step.kind === "make" && (
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {MAKES.map((m) => (
                    <button type="button" key={m} onClick={() => set("make", m)} className={optionCard(answers.make === m)} aria-pressed={answers.make === m}>
                      <span className="font-semibold">{m === "Other" ? (am ? "ሌላ" : "Other") : m}</span>
                    </button>
                  ))}
                </div>
                <label className="block max-w-sm">
                  <span className="field-label">{am ? "ሞዴል (አማራጭ)፣ ለምሳሌ Corolla፣ Vitz፣ Hilux" : "Model (optional), e.g. Corolla, Vitz, Hilux"}</span>
                  <input value={answers.model ?? ""} onChange={(e) => set("model", e.target.value)} />
                </label>
              </div>
            )}

            {step.kind === "driver" && (
              <div className="grid gap-5">
                <fieldset>
                  <legend className="mb-2 font-semibold">{am ? "የአሽከርካሪው ዕድሜ" : "Driver's age"}</legend>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {["18-24", "25-39", "40-59", "60+"].map((v) => (
                      <button type="button" key={v} onClick={() => set("driverAge", v)} className={optionCard(answers.driverAge === v)} aria-pressed={answers.driverAge === v}>
                        <span className="font-semibold">{v}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="mb-2 font-semibold">{am ? "መንጃ ፈቃድ ከያዘ ስንት ዓመት?" : "Years with a driving licence"}</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      ["0-2", am ? "ከ2 ዓመት በታች" : "Under 2"],
                      ["2-5", am ? "2–5 ዓመት" : "2–5 years"],
                      ["5+", am ? "ከ5 ዓመት በላይ" : "Over 5"],
                    ].map(([v, l]) => (
                      <button type="button" key={v} onClick={() => set("licence", v)} className={optionCard(answers.licence === v)} aria-pressed={answers.licence === v}>
                        <span className="font-semibold">{l}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>
            )}

            {step.kind === "ages" && (
              <div className="grid max-w-md gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="field-label">{am ? "የእርስዎ ዕድሜ" : "Your age"}</span>
                  <input autoFocus inputMode="numeric" value={answers.age ?? ""} onChange={(e) => set("age", e.target.value.replace(/\D/g, ""))} className="h-12! text-lg!" />
                </label>
                {(answers.who === "couple" || answers.who === "family") && (
                  <label className="block">
                    <span className="field-label">{am ? "የአጋርዎ ዕድሜ" : "Your partner's age"}</span>
                    <input inputMode="numeric" value={answers.partnerAge ?? ""} onChange={(e) => set("partnerAge", e.target.value.replace(/\D/g, ""))} className="h-12! text-lg!" />
                  </label>
                )}
              </div>
            )}

            {step.kind === "contact" && (
              <div className="grid max-w-lg gap-4">
                <p className="text-ink-soft">
                  {am
                    ? "ቀጥሎ ንፅፅሩን ያያሉ። ይህ መረጃ የሚላከው ከንፅፅሩ በኋላ ዋጋ ሲጠይቁ ለመረጧቸው ድርጅቶች ብቻ ነው።"
                    : "Next you'll see the comparison. These details are only sent when you ask the insurers you pick for a quote."}
                </p>
                <label className="block">
                  <span className="field-label">{am ? "ሙሉ ስም" : "Full name"}</span>
                  <input autoFocus autoComplete="name" value={answers.name ?? ""} onChange={(e) => set("name", e.target.value)} />
                </label>
                <label className="block">
                  <span className="field-label">{am ? "ስልክ (ቴሌብር / ዋትስአፕ)" : "Phone (telebirr / WhatsApp)"}</span>
                  <input inputMode="tel" autoComplete="tel" placeholder="09__ ___ ___" value={answers.phone ?? ""} onChange={(e) => set("phone", e.target.value)} />
                </label>
              </div>
            )}
          </div>

          {error && (
            <p role="alert" className="mt-4 flex items-center gap-2 font-semibold text-error">
              <Icon name="alert" />
              {error}
            </p>
          )}

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-4">
            <button type="button" onClick={() => (setError(""), setIndex(Math.max(0, index - 1)))} disabled={index === 0} className="btn">
              ← {am ? "ተመለስ" : "Back"}
            </button>
            <button type="submit" className="btn btn-brand min-w-40">
              {index === steps.length - 1 ? (am ? "ንፅፅሩን አሳይ" : "See my comparison") : am ? "ቀጥል →" : "Continue →"}
            </button>
          </div>
        </form>
      </section>

      <aside className="grid gap-3">
        {step.why && (
          <div className="rounded border border-line bg-card p-4 shadow-sm">
            <p className="mb-1 flex items-center gap-2 font-bold">
              <Icon name="info" className="h-4 w-4 text-brand" />
              {am ? "ለምን እንጠይቃለን" : "Why we ask"}
            </p>
            <p className="text-ink-soft">{step.why[lang]}</p>
          </div>
        )}
        <div className="rounded border border-line bg-card p-4 shadow-sm">
          <p className="mb-2 font-bold">{am ? "እስካሁን የመለሱት" : "Your answers so far"}</p>
          <Summary answers={answers} lang={lang} onEdit={(id) => setIndex(steps.findIndex((s) => s.id === id))} steps={steps} current={index} />
        </div>
      </aside>
    </div>
  );
}

function Summary({ answers, lang, steps, current, onEdit }: { answers: Answers; lang: Lang; steps: Step[]; current: number; onEdit: (id: string) => void }) {
  const am = lang === "am";
  const done = steps.slice(0, current).filter((s) => s.kind !== "contact");
  if (done.length === 0) return <p className="text-[13px] text-ink-soft">{am ? "መልሶችዎ እዚህ ይታያሉ።" : "Your answers appear here as you go."}</p>;
  const describe = (s: Step): string => {
    const a = answers;
    switch (s.kind) {
      case "choice":
        return s.options.find((o) => o.value === a[s.field])?.label[lang] ?? "—";
      case "multi":
        return (
          (a[s.field] ?? "")
            .split(",")
            .filter(Boolean)
            .map((v) => s.options.find((o) => o.value === v)?.label[lang])
            .join(", ") || (am ? "ምንም" : "None")
        );
      case "number":
        return s.money ? `${a[s.field]} ${am ? "ብር" : "ETB"}` : a[s.field] ?? "—";
      case "make":
        return [a.make, a.model].filter(Boolean).join(" ");
      case "driver":
        return `${a.driverAge} · ${a.licence}${am ? " ዓመት" : " yrs licence"}`;
      case "ages":
        return [a.age, a.partnerAge].filter(Boolean).join(" · ");
      default:
        return "";
    }
  };
  return (
    <ul className="grid gap-2 text-[13px]">
      {done.map((s) => (
        <li key={s.id} className="flex items-start justify-between gap-2 border-b border-line pb-2 last:border-0">
          <span className="min-w-0">
            <span className="block text-ink-soft">{s.title[lang]}</span>
            <span className="block font-semibold">{describe(s)}</span>
          </span>
          <button type="button" onClick={() => onEdit(s.id)} className="shrink-0 text-brand hover:underline">
            {am ? "ቀይር" : "Edit"}
          </button>
        </li>
      ))}
    </ul>
  );
}
