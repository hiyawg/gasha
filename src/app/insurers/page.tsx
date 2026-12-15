import { hours } from "@/lib/format";
import { getLang, t } from "@/lib/i18n";
import { insurerStats } from "@/lib/queries";

export default async function Scorecard() {
  const lang = await getLang();
  const am = lang === "am";
  const stats = (await insurerStats()).sort((a, b) => (a.medianHours ?? Infinity) - (b.medianHours ?? Infinity));
  const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : "—");

  return (
    <div className="space-y-10">
      <section className="max-w-3xl space-y-2">
        <h1 className="text-3xl font-bold">{t("navInsurers", lang)}</h1>
        <p className="text-ink-soft">
          {am
            ? "በጋሻ በኩል ከተላኩ ጥያቄዎች የተለካ። ድርጅቶች ምን ያህል እንደሚመልሱና በምን ያህል ፍጥነት። ማንም ድርጅት ይህን ቁጥር መለወጥ አይችልም።"
            : "Measured from requests sent through Gasha: how often each insurer replies, and how fast. No insurer can pay to change these numbers."}
        </p>
      </section>

      <div className="overflow-x-auto rounded-lg border border-line bg-card">
        <table className="w-full min-w-[600px] text-left text-[15px]">
          <thead className="bg-paper text-sm text-ink-soft">
            <tr>
              <th className="p-3 font-semibold">{am ? "ድርጅት" : "Insurer"}</th>
              <th className="p-3 font-semibold">{am ? "የደረሱ ጥያቄዎች" : "Requests received"}</th>
              <th className="p-3 font-semibold">{am ? "የመለሱት" : "Replied"}</th>
              <th className="p-3 font-semibold">{am ? "በጊዜው የመለሱት" : "Replied on time"}</th>
              <th className="p-3 font-semibold">{am ? "የመልስ ጊዜ (መካከለኛ)" : "Typical reply time"}</th>
            </tr>
          </thead>
          <tbody>
            {stats.map((s) => {
              const replyRate = s.received ? s.answered / s.received : 0;
              return (
                <tr key={s.id} className="border-t border-line">
                  <td className="p-3 font-semibold">{am ? s.name_am : s.name}</td>
                  <td className="tabular p-3">{s.received}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <span className="tabular w-10">{pct(s.answered, s.received)}</span>
                      <span className="h-2 w-28 overflow-hidden rounded bg-paper">
                        <span className={`block h-full ${replyRate >= 0.8 ? "bg-good" : replyRate >= 0.6 ? "bg-accent" : "bg-bad"}`} style={{ width: `${replyRate * 100}%` }} />
                      </span>
                    </div>
                  </td>
                  <td className="tabular p-3">{pct(s.onTime, s.received)}</td>
                  <td className="tabular p-3">{s.medianHours == null ? "—" : hours(s.medianHours, lang)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-ink-soft">
        {am
          ? "የሙከራ ቁጥሮች፦ እነዚህ ከናሙና ጥያቄዎች የተሰሉ ናቸው። ጥያቄዎች ገና ጊዜያቸው ያላለፈ ከሆነ አይቆጠሩም።"
          : "Demo figures: these are calculated from sample requests. Requests still inside their reply window are not counted until answered."}
      </p>

      <section id="how-we-compare" className="max-w-3xl space-y-3">
        <h2 className="text-2xl font-bold">{am ? "እንዴት እናወዳድራለን" : "How we compare"}</h2>
        <ul className="list-disc space-y-2 pl-5">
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
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
