import Link from "next/link";
import { getLang, t } from "@/lib/i18n";

export default async function Home() {
  const lang = await getLang();
  const am = lang === "am";

  const points = am
    ? [
        ["እውነተኛ ንፅፅር", "ዋጋ ብቻ አይደለም፤ ገደብ፣ ተቀናሽ፣ የማይሸፈኑ ነገሮችና ካሳ የሚወስደው ጊዜ በአንድ ሰንጠረዥ።"],
        ["አንድ ጥያቄ፣ ብዙ ድርጅቶች", "የሚፈልጉትን አንድ ጊዜ ይንገሩን። የመረጧቸው ድርጅቶች ሁሉ ይፋዊ ዋጋ ይልካሉ።"],
        ["እያንዳንዱን መልስ ይከታተሉ", "ማን እንደከፈተ፣ ማን ዋጋ እንደላከ፣ ማን እንደዘገየ በአንድ ገጽ ይዩ።"],
        ["ድርጅቶች በአፈፃፀም ይለካሉ", "ድርጅቶች ምን ያህል በፍጥነትና በምን ያህል መጠን እንደሚመልሱ በይፋ እናሳያለን።"],
      ]
    : [
        ["A real comparison", "Not just price: limits, excess, exclusions and claim times, in one table."],
        ["One request, many insurers", "Tell us what you need once. Every insurer you pick sends an official quote."],
        ["Follow every reply", "See who opened your request, who quoted, and who is late, on one page."],
        ["Insurers are measured", "We publish how fast and how often each insurer actually replies."],
      ];

  return (
    <div className="space-y-12">
      <section className="grid gap-8 md:grid-cols-[3fr_2fr] md:items-center">
        <div className="space-y-4">
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">{t("tagline", lang)}</h1>
          <p className="max-w-xl text-lg text-ink-soft">{t("heroSub", lang)}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/compare/motor" className="rounded-md bg-teal px-5 py-3 font-semibold text-white hover:bg-ink">
              {t("compareCar", lang)}
            </Link>
            <Link href="/compare/health" className="rounded-md border border-ink px-5 py-3 font-semibold hover:border-teal hover:text-teal">
              {t("compareHealth", lang)}
            </Link>
          </div>
        </div>
        <Link href="/business" className="block rounded-lg border border-line bg-ink p-6 text-white hover:bg-teal">
          <span className="text-sm uppercase tracking-wider text-accent-soft">{t("navBusiness", lang)}</span>
          <span className="mt-2 block text-2xl font-bold">{t("businessCta", lang)}</span>
          <span className="mt-3 block text-white/80">
            {am
              ? "ተሽከርካሪዎች፣ የሠራተኞች ጤና፣ ሕንፃዎች፣ የባሕር ጭነት። የተሽከርካሪና የሠራተኞች ዝርዝር ይለጥፉ፣ ከብዙ ድርጅቶች ሐሳብ ይቀበሉ፣ ጎን ለጎን ያወዳድሩ።"
              : "Fleet, staff health, buildings, cargo. Paste your vehicle and staff lists, get proposals from several insurers, and compare them side by side."}
          </span>
          <span className="mt-4 inline-block font-semibold">{am ? "ጥያቄ ይጀምሩ →" : "Start a request →"}</span>
        </Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {points.map(([title, body]) => (
          <div key={title} className="rounded-lg border border-line bg-card p-5">
            <h2 className="mb-1 text-lg font-bold">{title}</h2>
            <p className="text-ink-soft">{body}</p>
          </div>
        ))}
      </section>

      <section className="rounded-lg border border-line bg-card p-5">
        <h2 className="mb-2 text-lg font-bold">{am ? "ቀድመው ጥያቄ ልከዋል?" : "Already sent a request?"}</h2>
        <Link href="/track" className="font-semibold text-teal hover:underline">
          {t("navTrack", lang)} →
        </Link>
      </section>
    </div>
  );
}
