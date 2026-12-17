import Link from "next/link";
import { getLang, t } from "@/lib/i18n";
import { Card, Icon, IconTile, PageHeader, type IconName, type TileColor } from "@/components/ui";
import { findRequest } from "@/app/actions";

export default async function Home() {
  const lang = await getLang();
  const am = lang === "am";

  const starts: { href: string; icon: IconName; color: TileColor; title: string; body: string }[] = [
    {
      href: "/quote/motor",
      icon: "car",
      color: "brand",
      title: t("compareCar", lang),
      body: am ? "9 ቀላል ጥያቄዎች፣ 2 ደቂቃ። ሙሉ መድን፦ አደጋ፣ ስርቆት፣ እሳት።" : "9 quick questions, about 2 minutes. Comprehensive cover: accidents, theft, fire.",
    },
    {
      href: "/quote/health",
      icon: "heart",
      color: "rose",
      title: t("compareHealth", lang),
      body: am ? "6 ቀላል ጥያቄዎች። ለእርስዎና ለቤተሰብዎ፦ ሆስፒታል፣ ክሊኒክ፣ ወሊድ።" : "6 quick questions. For you and your family: hospital, clinic visits, maternity.",
    },
    {
      href: "/business",
      icon: "building",
      color: "violet",
      title: t("businessCta", lang),
      body: am ? "ተሽከርካሪዎች፣ የሠራተኞች ጤና፣ ሕንፃዎች፣ የባሕር ጭነት በአንድ ጥያቄ።" : "Fleet, staff health, buildings and cargo in a single request.",
    },
  ];

  const points = am
    ? [
        ["እውነተኛ ንፅፅር", "ዋጋ ብቻ አይደለም፤ ገደብ፣ ተቀናሽ፣ የማይሸፈኑ ነገሮችና ካሳ የሚወስደው ጊዜ።"],
        ["አንድ ጥያቄ፣ ብዙ ድርጅቶች", "የመረጧቸው ድርጅቶች ሁሉ ይፋዊ ዋጋ ይልካሉ።"],
        ["እያንዳንዱን መልስ ይከታተሉ", "ማን እንደከፈተ፣ ማን ዋጋ እንደላከ፣ ማን እንደዘገየ ይዩ።"],
        ["ድርጅቶች በአፈፃፀም ይለካሉ", "የመልስ ፍጥነታቸውን በይፋ እናሳያለን።"],
      ]
    : [
        ["A real comparison", "Not just price: limits, excess, exclusions and claim times."],
        ["One request, many insurers", "Every insurer you pick sends an official quote."],
        ["Follow every reply", "See who opened your request, who quoted, and who is late."],
        ["Insurers are measured", "We publish how fast each insurer actually replies."],
      ];

  return (
    <>
      <PageHeader
        icon="shield"
        eyebrow={am ? "ጋሻ · የመድን ገበያ" : "Gasha · Insurance Marketplace"}
        title={t("tagline", lang)}
        description={t("heroSub", lang)}
        actions={
          <>
            <Link href="/quote/motor" className="btn btn-brand">
              {am ? "የመኪና ዋጋ ያግኙ" : "Get car quotes"}
            </Link>
            <Link href="/quote/health" className="btn">
              {am ? "የጤና ዋጋ ያግኙ" : "Get health quotes"}
            </Link>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title={am ? "ንፅፅር ይጀምሩ" : "Start a comparison"} icon="list" className="lg:col-span-2">
          <ul className="grid gap-3">
            {starts.map((s) => (
              <li key={s.href}>
                <Link href={s.href} className="group flex items-center gap-4 rounded border border-line p-4 hover:border-brand hover:bg-brand-soft/40">
                  <IconTile name={s.icon} color={s.color} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold group-hover:text-brand">{s.title}</span>
                    <span className="block text-ink-soft">{s.body}</span>
                  </span>
                  <span className="text-xl text-ink-faint group-hover:text-brand" aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <div className="grid content-start gap-4">
          <Card title={t("navTrack", lang)} icon="search" color="teal">
            <form action={findRequest} className="grid gap-2">
              <label htmlFor="home-ref" className="field-label">
                {t("ref", lang)}
              </label>
              <div className="flex gap-2">
                <input id="home-ref" name="ref" required placeholder="G-AB3CD7E" className="uppercase" />
                <button className="btn btn-brand">{t("find", lang)}</button>
              </div>
            </form>
          </Card>

          <Card title={am ? "ለምን ጋሻ" : "Why Gasha"} icon="shield" color="navy">
            <ul className="grid gap-3">
              {points.map(([title, body]) => (
                <li key={title} className="flex gap-3">
                  <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                  <span>
                    <span className="block font-semibold">{title}</span>
                    <span className="block text-ink-soft">{body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
