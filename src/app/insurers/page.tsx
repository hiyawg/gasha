import { hours } from "@/lib/format";
import { getLang, t } from "@/lib/i18n";
import { insurerStats } from "@/lib/queries";
import { Alert, Badge, Card, Highlights, Icon, PageHeader } from "@/components/ui";

export default async function Scorecard() {
  const lang = await getLang();
  const am = lang === "am";
  const stats = (await insurerStats()).sort((a, b) => (a.medianHours ?? Infinity) - (b.medianHours ?? Infinity));
  const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : "—");
  const received = stats.reduce((n, s) => n + s.received, 0);
  const answered = stats.reduce((n, s) => n + s.answered, 0);
  const fastest = stats.find((s) => s.medianHours != null);

  return (
    <>
      <PageHeader
        icon="chart"
        color="green"
        eyebrow={am ? "ግልጽነት" : "Transparency"}
        title={t("navInsurers", lang)}
        description={
          am
            ? "በጋሻ በኩል ከተላኩ ጥያቄዎች የተለካ፦ ድርጅቶች ምን ያህል እንደሚመልሱና በምን ያህል ፍጥነት። ማንም ድርጅት ይህን ቁጥር መለወጥ አይችልም።"
            : "Measured from requests sent through Gasha: how often each insurer replies, and how fast. No insurer can pay to change these numbers."
        }
      >
        <Highlights
          items={[
            { label: am ? "የተለኩ ድርጅቶች" : "Insurers measured", value: stats.length },
            { label: am ? "የተቆጠሩ ጥያቄዎች" : "Requests counted", value: received },
            { label: am ? "አጠቃላይ የመልስ መጠን" : "Overall reply rate", value: pct(answered, received) },
            { label: am ? "ፈጣኑ" : "Fastest typical reply", value: fastest ? `${am ? fastest.name_am : fastest.name} · ${hours(fastest.medianHours!, lang)}` : "—" },
          ]}
        />
      </PageHeader>

      <Alert tone="info">
        {am
          ? "የሙከራ ቁጥሮች፦ እነዚህ ከናሙና ጥያቄዎች የተሰሉ ናቸው። ጥያቄዎች ገና ጊዜያቸው ያላለፈ ከሆነ እስኪመለሱ አይቆጠሩም።"
          : "Demo figures: these are calculated from sample requests. Requests still inside their reply window are not counted until answered."}
      </Alert>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Card title={am ? "የመልስ አፈፃፀም" : "Reply performance"} icon="chart" color="green" flush className="lg:col-span-2">
          <div className="overflow-x-auto border-t border-line">
            <table className="data-table min-w-[640px]">
              <thead>
                <tr>
                  <th>#</th>
                  <th>{am ? "ድርጅት" : "Insurer"}</th>
                  <th>{am ? "ጥያቄዎች" : "Requests"}</th>
                  <th>{am ? "የመለሱት" : "Replied"}</th>
                  <th>{am ? "በጊዜው" : "On time"}</th>
                  <th>{am ? "የመልስ ጊዜ" : "Typical reply"}</th>
                </tr>
              </thead>
              <tbody>
                {stats.map((s, i) => {
                  const rate = s.received ? s.answered / s.received : 0;
                  const bar = rate >= 0.8 ? "bg-success" : rate >= 0.6 ? "bg-orange-tile" : "bg-error";
                  return (
                    <tr key={s.id}>
                      <td className="tabular text-ink-soft">{i + 1}</td>
                      <td className="font-semibold">{am ? s.name_am : s.name}</td>
                      <td className="tabular">{s.received}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <span className="tabular w-10 font-semibold">{pct(s.answered, s.received)}</span>
                          <span className="h-2 w-28 overflow-hidden rounded-full bg-[#e4e7eb]">
                            <span className={`block h-full rounded-full ${bar}`} style={{ width: `${rate * 100}%` }} />
                          </span>
                        </div>
                      </td>
                      <td className="tabular">{pct(s.onTime, s.received)}</td>
                      <td>
                        {s.medianHours == null ? (
                          "—"
                        ) : (
                          <Badge tone={s.medianHours <= 24 ? "success" : s.medianHours <= 48 ? "warning" : "error"}>{hours(s.medianHours, lang)}</Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <div id="how-we-compare" className="scroll-mt-28">
          <Card title={am ? "እንዴት እናወዳድራለን" : "How we compare"} icon="shield" color="navy">
            <ul className="grid gap-3">
              {(am
                ? [
                    "እያንዳንዱ ፖሊሲ በአንድ ዓይነት የሽፋን ዝርዝር ላይ ይቀመጣል፣ ስለዚህ ተመሳሳይ ነገሮችን ጎን ለጎን ያያሉ።",
                    "ውጤቶች በዋጋ ይደረደራሉ። ማንም ድርጅት ከፍ ብሎ ለመታየት አይከፍልም።",
                    "ዝቅተኛውን ዋጋ ሲመርጡ የሚያጡትን ሁልጊዜ እናሳያለን።",
                    "ዋጋዎቹ ግምቶች ናቸው፤ የመጨረሻውን ዋጋ ድርጅቱ ያረጋግጣል።",
                    "ፖሊሲ ሲገዙ ከድርጅቱ ኮሚሽን እንቀበላለን። መጠኑ ለሁሉም ድርጅቶች ተመሳሳይ ነው፣ ደረጃውንም አይቀይርም።",
                  ]
                : [
                    "Every policy is mapped onto the same list of cover features, so you see like for like.",
                    "Results are sorted by price. No insurer pays to appear higher.",
                    "We always show what you give up by choosing the cheapest option.",
                    "Prices are estimates from published rates; the insurer confirms the final price.",
                    "When you buy, the insurer pays us a commission. It is the same rate for every insurer and does not change the order.",
                  ]
              ).map((s) => (
                <li key={s} className="flex gap-2">
                  <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
