"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Lang, RetailLine } from "@/lib/catalog";
import Link from "next/link";
import { setLang } from "@/app/actions";
import { Icon, type IconName } from "./ui";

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

// Most common on Ethiopian roads first; the rest appear under "Show more" or by search.
const MAKES = [
  "Toyota", "Hyundai", "Suzuki", "Nissan", "Isuzu", "Mitsubishi", "Volkswagen", "Kia", "Lifan",
  "BYD", "Mercedes-Benz", "Ford", "Honda", "Mazda", "Geely", "Peugeot", "Land Rover", "BMW",
  "Chevrolet", "Renault", "Daewoo", "FAW", "Iveco", "Sinotruk", "Volvo", "Jeep",
];
const MAKES_SHOWN = 9;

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
  const [editing, setEditing] = useState(false);
  const [makeQuery, setMakeQuery] = useState("");
  const [allMakes, setAllMakes] = useState(false);
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  const am = lang === "am";

  const steps = all.filter((s) => !s.when || s.when(answers));
  const step = steps[Math.min(index, steps.length - 1)];
  const progress = Math.round((index / steps.length) * 100);
  const answered = valid() === "";

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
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

  function go(i: number) {
    setError("");
    setEditing(false);
    setIndex(Math.max(0, Math.min(i, steps.length - 1)));
  }

  function next() {
    const problem = valid();
    if (problem) return setError(problem);
    if (index < steps.length - 1) return go(index + 1);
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

  // Picking a single answer moves on by itself, as compare sites do.
  function pick(field: string, v: string) {
    set(field, v);
    setTimeout(() => go(index + 1), 220);
  }

  const pill = (selected: boolean) =>
    `flex min-h-16 w-full items-center gap-4 rounded-full bg-white px-6 py-3 text-left text-[17px] shadow-[0_2px_12px_rgba(20,30,50,0.08)] ring-2 transition hover:-translate-y-px hover:shadow-[0_6px_18px_rgba(20,30,50,0.12)] ${
      selected ? "ring-go" : "ring-transparent"
    }`;

  const makes = MAKES.filter((m) => m.toLowerCase().includes(makeQuery.trim().toLowerCase()));
  const visibleMakes = makeQuery || allMakes ? makes : makes.slice(0, MAKES_SHOWN);

  return (
    <>
      {/* Top bar */}
      <header className="bg-white shadow-[0_2px_10px_rgba(0,0,0,0.06)]">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white">
              <Icon name="shield" className="h-5 w-5" />
            </span>
            <span className="text-[26px] leading-none font-bold tracking-tight">
              Gasha<span className="ml-1 text-[17px] font-semibold text-brand">ጋሻ</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <form action={setLang}>
              <input type="hidden" name="lang" value={am ? "en" : "am"} />
              <button className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 font-semibold text-ink-soft hover:bg-funnel">
                <Icon name="globe" className="h-5 w-5" />
                {am ? "EN" : "አማ"}
              </button>
            </form>
            <button
              type="button"
              onClick={() => setEditing((e) => !e)}
              aria-expanded={editing}
              className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink px-5 font-bold hover:bg-ink hover:text-white"
            >
              {am ? "መረጃ ቀይር" : "Edit info"}
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                <path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {editing && (
        <div className="mx-auto mt-4 max-w-3xl px-4">
          <div className="step-in rounded-3xl bg-white p-6 shadow-[0_8px_30px_rgba(20,30,50,0.12)]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold">{am ? "እስካሁን የመለሱት" : "Your answers so far"}</h2>
              <button type="button" onClick={() => setEditing(false)} aria-label={am ? "ዝጋ" : "Close"} className="rounded-full p-1.5 hover:bg-funnel">
                <Icon name="close" />
              </button>
            </div>
            <Summary answers={answers} lang={lang} steps={steps} current={index} onEdit={(id) => go(steps.findIndex((s) => s.id === id))} />
          </div>
        </div>
      )}

      <main className="mx-auto max-w-[920px] px-4 pt-8 pb-16 sm:px-8">
        <p className="flex items-center justify-center gap-2 text-center text-[17px]">
          <Icon name="shield" className="h-5 w-5 shrink-0 text-go" />
          <span>
          {line === "motor"
            ? am
              ? <>እስከ <strong>5 መድን ድርጅቶችን</strong> በ2 ደቂቃ ውስጥ ያወዳድሩ። በነጻ።</>
              : <>Compare up to <strong>5 insurers</strong> in about 2 minutes. Free, no obligation.</>
            : am
              ? <>ለቤተሰብዎ የጤና መድንን <strong>በነጻ</strong> ያወዳድሩ።</>
              : <>Compare family health cover <strong>for free</strong>, no obligation.</>}
          </span>
        </p>
        <p className="mt-1 text-center text-[13px] text-ink-faint">
          {am ? "ሙከራ፦ ድርጅቶቹና ዋጋዎቹ ናሙናዎች ናቸው።" : "Demo: the insurers and prices are samples."}
        </p>

        {/* Progress */}
        <div className="mx-auto mt-7 flex max-w-[620px] items-center gap-4" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={am ? `ደረጃ ${index + 1} ከ${steps.length}` : `Step ${index + 1} of ${steps.length}`}>
          <span className="inline-flex h-9 w-8 items-center justify-center rounded-md bg-go text-white">
            <Icon name="list" className="h-4 w-4" />
          </span>
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e2e2de]">
            <span className="block h-full rounded-full bg-go transition-[width] duration-500 ease-out" style={{ width: `${Math.max(progress, 3)}%` }} />
          </span>
          <span className={`inline-flex h-9 w-8 items-center justify-center ${progress === 100 ? "text-go" : "text-go/70"}`}>
            <Icon name="lock" className="h-7 w-7" />
          </span>
        </div>

        <form
          key={step.id}
          className="step-in mt-9"
          onSubmit={(e) => {
            e.preventDefault();
            next();
          }}
        >
          <h1 ref={heading} tabIndex={-1} className="text-[32px] leading-tight font-bold tracking-tight outline-none sm:text-[42px]">
            {step.title[lang]}
          </h1>
          {step.help && <p className="mt-2 text-[17px] text-ink-soft">{step.help[lang]}</p>}

          <div className="mt-7">
            {step.kind === "choice" && (
              <div className={`grid gap-3.5 sm:grid-cols-2 ${step.options.length > 4 ? "lg:grid-cols-3" : ""}`}>
                {step.options.map((o) => (
                  <button type="button" key={o.value} onClick={() => pick(step.field, o.value)} className={pill(answers[step.field] === o.value)} aria-pressed={answers[step.field] === o.value}>
                    {o.icon && (
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                        <Icon name={o.icon} className="h-5 w-5" />
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block font-semibold">{o.label[lang]}</span>
                      {o.hint && <span className="block text-[14px] text-ink-soft">{o.hint[lang]}</span>}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {step.kind === "multi" && (
              <div className="grid gap-3.5 sm:grid-cols-2">
                {step.options.map((o) => {
                  const chosen = (answers[step.field] ?? "").split(",").filter(Boolean);
                  const on = chosen.includes(o.value);
                  return (
                    <button type="button" key={o.value} aria-pressed={on} onClick={() => set(step.field, (on ? chosen.filter((c) => c !== o.value) : [...chosen, o.value]).join(","))} className={pill(on)}>
                      <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${on ? "border-go bg-go text-white" : "border-line-strong"}`}>
                        {on && <Icon name="check" className="h-3.5 w-3.5" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-semibold">{o.label[lang]}</span>
                        {o.hint && <span className="block text-[14px] text-ink-soft">{o.hint[lang]}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {step.kind === "number" && (
              <div className="grid gap-4">
                <label className="relative block max-w-md">
                  <span className="sr-only">{step.title[lang]}</span>
                  {step.money && <span className="absolute top-1/2 left-6 -translate-y-1/2 text-lg font-semibold text-ink-soft">{am ? "ብር" : "ETB"}</span>}
                  <input
                    autoFocus
                    inputMode="numeric"
                    placeholder={step.placeholder}
                    value={answers[step.field] ?? ""}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/[^\d]/g, "");
                      set(step.field, step.money && raw ? Number(raw).toLocaleString("en-US") : raw);
                    }}
                    className={`h-16! rounded-full! border-[#d9d9d4]! bg-white! px-6! text-xl! shadow-[0_2px_12px_rgba(20,30,50,0.06)] ${step.money ? "pl-16!" : ""}`}
                  />
                </label>
                {step.quick && (
                  <div className="flex flex-wrap gap-2.5">
                    {step.quick.map((n) => {
                      const v = step.money ? n.toLocaleString("en-US") : String(n);
                      return (
                        <button type="button" key={n} onClick={() => set(step.field, v)} className={`rounded-full bg-white px-5 py-2.5 font-semibold shadow-[0_2px_10px_rgba(20,30,50,0.07)] ring-2 ${answers[step.field] === v ? "ring-go" : "ring-transparent hover:ring-line-strong"}`}>
                          {v}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {step.kind === "make" && (
              <div className="grid gap-3.5">
                <label className="relative block">
                  <span className="sr-only">{am ? "ስሪት ይፈልጉ" : "Search car make"}</span>
                  <Icon name="search" className="pointer-events-none absolute top-1/2 left-6 h-6 w-6 -translate-y-1/2 text-ink" />
                  <input
                    value={makeQuery}
                    onChange={(e) => setMakeQuery(e.target.value)}
                    placeholder={am ? "የመኪና ስሪት ይፈልጉ" : "Search car make"}
                    className="h-16! rounded-full! border-[#d9d9d4]! bg-white! pr-6! pl-16! text-lg!"
                  />
                </label>
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleMakes.map((m) => (
                    <button type="button" key={m} onClick={() => set("make", m)} className={pill(answers.make === m)} aria-pressed={answers.make === m}>
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-funnel text-[15px] font-bold text-ink-soft">{m.slice(0, 2).toUpperCase()}</span>
                      <span className="font-medium">{m}</span>
                    </button>
                  ))}
                  {makes.length === 0 && (
                    <button type="button" onClick={() => set("make", makeQuery.trim())} className={pill(answers.make === makeQuery.trim())}>
                      <span className="font-medium">
                        {am ? "ይህን ተጠቀም፦ " : "Use "}“{makeQuery.trim()}”
                      </span>
                    </button>
                  )}
                </div>
                {!makeQuery && !allMakes && makes.length > MAKES_SHOWN && (
                  <button type="button" onClick={() => setAllMakes(true)} className="inline-flex h-14 items-center gap-3 justify-self-start rounded-full border-2 border-ink px-7 text-lg font-bold hover:bg-ink hover:text-white">
                    {am ? "ተጨማሪ አሳይ" : "Show more"}
                    <span className="text-2xl leading-none font-normal">+</span>
                  </button>
                )}
                {answers.make && (
                  <label className="step-in block max-w-md">
                    <span className="mb-1.5 block font-semibold">{am ? `የ${answers.make} ሞዴል (አማራጭ)` : `${answers.make} model (optional)`}</span>
                    <input value={answers.model ?? ""} onChange={(e) => set("model", e.target.value)} placeholder={am ? "ለምሳሌ Corolla፣ Vitz፣ Hilux" : "e.g. Corolla, Vitz, Hilux"} className="h-14! rounded-full! border-[#d9d9d4]! bg-white! px-6! text-lg!" />
                  </label>
                )}
              </div>
            )}

            {step.kind === "driver" && (
              <div className="grid gap-7">
                <fieldset>
                  <legend className="mb-3 text-lg font-semibold">{am ? "የአሽከርካሪው ዕድሜ" : "Driver's age"}</legend>
                  <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
                    {["18-24", "25-39", "40-59", "60+"].map((v) => (
                      <button type="button" key={v} onClick={() => set("driverAge", v)} className={pill(answers.driverAge === v)} aria-pressed={answers.driverAge === v}>
                        <span className="font-semibold">{v}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="mb-3 text-lg font-semibold">{am ? "መንጃ ፈቃድ ከያዘ ስንት ዓመት?" : "Years with a driving licence"}</legend>
                  <div className="grid gap-3.5 sm:grid-cols-3">
                    {[
                      ["0-2", am ? "ከ2 ዓመት በታች" : "Under 2 years"],
                      ["2-5", am ? "2–5 ዓመት" : "2–5 years"],
                      ["5+", am ? "ከ5 ዓመት በላይ" : "Over 5 years"],
                    ].map(([v, l]) => (
                      <button type="button" key={v} onClick={() => set("licence", v)} className={pill(answers.licence === v)} aria-pressed={answers.licence === v}>
                        <span className="font-semibold">{l}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>
            )}

            {step.kind === "ages" && (
              <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block font-semibold">{am ? "የእርስዎ ዕድሜ" : "Your age"}</span>
                  <input autoFocus inputMode="numeric" value={answers.age ?? ""} onChange={(e) => set("age", e.target.value.replace(/\D/g, ""))} className="h-16! rounded-full! border-[#d9d9d4]! bg-white! px-6! text-xl!" />
                </label>
                {(answers.who === "couple" || answers.who === "family") && (
                  <label className="block">
                    <span className="mb-1.5 block font-semibold">{am ? "የአጋርዎ ዕድሜ" : "Your partner's age"}</span>
                    <input inputMode="numeric" value={answers.partnerAge ?? ""} onChange={(e) => set("partnerAge", e.target.value.replace(/\D/g, ""))} className="h-16! rounded-full! border-[#d9d9d4]! bg-white! px-6! text-xl!" />
                  </label>
                )}
              </div>
            )}

            {step.kind === "contact" && (
              <div className="grid max-w-xl gap-5">
                <p className="text-[17px] text-ink-soft">
                  {am
                    ? "ቀጥሎ ንፅፅሩን ያያሉ። ይህ መረጃ የሚላከው ከንፅፅሩ በኋላ ዋጋ ሲጠይቁ ለመረጧቸው ድርጅቶች ብቻ ነው።"
                    : "Next you'll see your comparison. These details are only sent when you ask the insurers you pick for a quote."}
                </p>
                <label className="block">
                  <span className="mb-1.5 block font-semibold">{am ? "ሙሉ ስም" : "Full name"}</span>
                  <input autoFocus autoComplete="name" value={answers.name ?? ""} onChange={(e) => set("name", e.target.value)} className="h-16! rounded-full! border-[#d9d9d4]! bg-white! px-6! text-lg!" />
                </label>
                <label className="block">
                  <span className="mb-1.5 block font-semibold">{am ? "ስልክ (ቴሌብር / ዋትስአፕ)" : "Phone (telebirr / WhatsApp)"}</span>
                  <input inputMode="tel" autoComplete="tel" placeholder="09__ ___ ___" value={answers.phone ?? ""} onChange={(e) => set("phone", e.target.value)} className="h-16! rounded-full! border-[#d9d9d4]! bg-white! px-6! text-lg!" />
                </label>
              </div>
            )}
          </div>

          {step.why && (
            <p className="mt-5 flex items-start gap-2 text-[15px] text-ink-soft">
              <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
              {step.why[lang]}
            </p>
          )}

          {error && (
            <p role="alert" className="mt-4 flex items-center gap-2 font-semibold text-error">
              <Icon name="alert" />
              {error}
            </p>
          )}

          <div className="mt-12 flex items-center justify-between gap-3">
            {index > 0 ? (
              <button type="button" onClick={() => go(index - 1)} className="inline-flex h-14 items-center gap-2 rounded-full px-4 text-lg font-bold text-ink-soft hover:text-ink">
                <span aria-hidden="true">←</span> {am ? "ተመለስ" : "Back"}
              </button>
            ) : (
              <span />
            )}
            <button
              type="submit"
              aria-disabled={!answered}
              className={`inline-flex h-16 min-w-44 items-center justify-center gap-3 rounded-full px-9 text-xl font-bold text-white transition-colors ${answered ? "bg-go hover:bg-go-dark" : "bg-go/35"}`}
            >
              {index === steps.length - 1 ? (am ? "ንፅፅሩን አሳይ" : "See my comparison") : am ? "ቀጥል" : "Next"}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>
      </main>

      <footer className="mx-auto max-w-[920px] border-t border-[#e2e2de] px-4 py-6 text-center text-[13px] text-ink-faint">
        © 2026 Gasha · {am ? "በኢትዮጵያ ፈቃድ ያላቸው መድን ድርጅቶችን ያወዳድሩ" : "Compare licensed insurers in Ethiopia"}
      </footer>
    </>
  );
}

function Summary({ answers, lang, steps, current, onEdit }: { answers: Answers; lang: Lang; steps: Step[]; current: number; onEdit: (id: string) => void }) {
  const am = lang === "am";
  const done = steps.slice(0, current).filter((s) => s.kind !== "contact");
  if (done.length === 0) return <p className="text-ink-soft">{am ? "መልሶችዎ እዚህ ይታያሉ።" : "Your answers appear here as you go."}</p>;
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
    <ul className="grid gap-1 sm:grid-cols-2 sm:gap-x-6">
      {done.map((s) => (
        <li key={s.id} className="flex items-start justify-between gap-3 border-b border-[#ececea] py-2.5">
          <span className="min-w-0">
            <span className="block text-[13px] text-ink-soft">{s.title[lang]}</span>
            <span className="block font-semibold">{describe(s)}</span>
          </span>
          <button type="button" onClick={() => onEdit(s.id)} className="shrink-0 font-semibold text-brand hover:underline">
            {am ? "ቀይር" : "Edit"}
          </button>
        </li>
      ))}
    </ul>
  );
}
