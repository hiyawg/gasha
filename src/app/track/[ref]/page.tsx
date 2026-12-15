import { notFound } from "next/navigation";
import { itemFacts, lineName } from "@/lib/describe";
import { birr, dateTime } from "@/lib/format";
import { getLang, t } from "@/lib/i18n";
import { getRequest } from "@/lib/queries";
import { chooseQuoteAction } from "@/app/actions";

const statusStyle = {
  sent: "bg-paper text-ink-soft",
  viewed: "bg-accent-soft text-accent",
  quoted: "bg-teal-soft text-teal",
  declined: "bg-bad-soft text-bad",
} as const;

export default async function TrackPage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ new?: string }> }) {
  const { ref } = await params;
  const { new: isNew } = await searchParams;
  const found = await getRequest(decodeURIComponent(ref));
  if (!found) notFound();
  const { request, items, participants, quotes } = found;
  const lang = await getLang();
  const am = lang === "am";
  const overdue = Date.now() > request.deadline_at;
  const name = (id: string) => {
    const p = participants.find((x) => x.id === id)!;
    return am ? p.name_am : p.name;
  };

  return (
    <div className="space-y-8">
      {isNew && (
        <div className="rounded-lg border border-teal bg-teal-soft p-4">
          <p className="font-semibold text-teal">{am ? "ጥያቄዎ ተልኳል።" : "Your request has been sent."}</p>
          <p className="text-sm">
            {am ? `ይህን ቁጥር ያስቀምጡ፦ ` : "Keep this number to come back to this page: "}
            <strong className="tabular">{request.ref}</strong>
          </p>
        </div>
      )}

      <section className="space-y-1">
        <p className="text-sm text-ink-soft">
          {t("ref", lang)} <span className="tabular font-semibold text-ink">{request.ref}</span>
          {request.company && ` · ${request.company}`}
        </p>
        <h1 className="text-3xl font-bold">{items.map((i) => lineName(i.line, lang)).join(" · ")}</h1>
        <p className={overdue ? "font-semibold text-bad" : "text-ink-soft"}>
          {t("replyBy", lang)}: {dateTime(request.deadline_at, lang)}
          {overdue && ` · ${t("overdue", lang)}`}
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">{am ? "የመድን ድርጅቶች ሁኔታ" : "Where each insurer is"}</h2>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {participants.map((p) => {
            const late = overdue && (p.status === "sent" || p.status === "viewed");
            return (
              <li key={p.id} className="rounded-lg border border-line bg-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold">{am ? p.name_am : p.name}</span>
                  <span className={`rounded px-2 py-0.5 text-xs font-semibold ${statusStyle[p.status]}`}>{t(`status_${p.status}`, lang)}</span>
                </div>
                <ul className="mt-3 space-y-1 text-sm text-ink-soft">
                  <li>✓ {am ? "ተልኳል" : "Sent"} {dateTime(request.created_at, lang)}</li>
                  {p.viewed_at && <li>✓ {am ? "ተከፍቷል" : "Opened"} {dateTime(p.viewed_at, lang)}</li>}
                  {p.responded_at && (
                    <li>
                      ✓ {am ? "መልስ" : "Replied"} {dateTime(p.responded_at, lang)}
                    </li>
                  )}
                  {p.decline_reason && <li className="text-bad">{p.decline_reason}</li>}
                  {late && <li className="font-semibold text-bad">{am ? "ከተስማሙበት ጊዜ ዘግይቷል" : "Past the agreed reply time"}</li>}
                </ul>
              </li>
            );
          })}
        </ol>
      </section>

      {items.map((item) => {
        const itemQuotes = quotes.filter((q) => q.item_id === item.id);
        return (
          <section key={item.id} className="space-y-3">
            <div>
              <h2 className="text-xl font-bold">
                {am ? "የደረሱ ዋጋዎች፦ " : "Quotes received: "}
                {lineName(item.line, lang)}
              </h2>
              <p className="text-sm text-ink-soft">{itemFacts(item, lang).join(" · ")}</p>
            </div>
            {itemQuotes.length === 0 ? (
              <p className="rounded-lg border border-dashed border-line p-4 text-ink-soft">
                {am ? "እስካሁን ዋጋ አልደረሰም። ድርጅቶች ሲመልሱ እዚህ ይታያል።" : "No quotes yet. They appear here as insurers reply."}
              </p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-line bg-card">
                <table className="w-full min-w-[640px] text-left text-[15px]">
                  <thead className="bg-paper text-sm text-ink-soft">
                    <tr>
                      <th className="p-3 font-semibold">{am ? "ድርጅት" : "Insurer"}</th>
                      <th className="p-3 font-semibold">{am ? "ዓመታዊ ዓረቦን" : "Yearly premium"}</th>
                      <th className="p-3 font-semibold">{t("excess", lang)}</th>
                      <th className="p-3 font-semibold">{t("terms", lang)}</th>
                      <th className="p-3 font-semibold">{t("validUntil", lang)}</th>
                      <th className="p-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {itemQuotes.map((q, i) => {
                      const chosen = request.chosen_quote_id === q.id;
                      return (
                        <tr key={q.id} className={`border-t border-line align-top ${chosen ? "bg-teal-soft" : ""}`}>
                          <td className="p-3 font-semibold">{name(q.insurer_id)}</td>
                          <td className="tabular p-3 font-bold">
                            {birr(q.premium, lang)}
                            {i === 0 && itemQuotes.length > 1 && <span className="ml-2 rounded bg-teal-soft px-1.5 py-0.5 text-xs text-teal">{t("cheapest", lang)}</span>}
                          </td>
                          <td className="p-3">{q.excess ?? "—"}</td>
                          <td className="max-w-xs p-3 text-sm">{q.terms ?? "—"}</td>
                          <td className="tabular p-3 text-sm">{dateTime(q.valid_until, lang)}</td>
                          <td className="p-3">
                            {chosen ? (
                              <span className="font-semibold text-teal">{t("chosen", lang)}</span>
                            ) : (
                              <form action={chooseQuoteAction}>
                                <input type="hidden" name="ref" value={request.ref} />
                                <input type="hidden" name="quote" value={q.id} />
                                <button className="rounded border border-teal px-3 py-1 text-sm font-semibold text-teal hover:bg-teal hover:text-white">{t("choose", lang)}</button>
                              </form>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}

      {request.chosen_quote_id && (
        <p className="rounded-lg border border-line bg-card p-4">
          {am
            ? "የመረጡት ድርጅት ምርጫዎን በመግቢያው ላይ ያያል፤ ክፍያና ፖሊሲ ለማጠናቀቅ በስልክ ያገኝዎታል።"
            : "The insurer you chose sees your choice in its portal and will call you to take payment and issue the policy."}
        </p>
      )}
    </div>
  );
}
