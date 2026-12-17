import { notFound } from "next/navigation";
import { itemFacts, lineName } from "@/lib/describe";
import { birr, dateTime } from "@/lib/format";
import { getLang, t } from "@/lib/i18n";
import { getRequest } from "@/lib/queries";
import { chooseQuoteAction } from "@/app/actions";
import Link from "next/link";
import { Alert, Badge, ButtonGroup, Card, FieldGrid, Highlights, Icon, PageHeader, Path, SectionBar, type BadgeTone } from "@/components/ui";

const statusTone: Record<string, BadgeTone> = { sent: "neutral", viewed: "warning", quoted: "success", declined: "error" };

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

  const stage = request.chosen_quote_id ? 4 : quotes.length ? 2 : participants.some((p) => p.viewed_at) ? 1 : 0;
  const steps = am ? ["ተልኳል", "ድርጅቶች እየገመገሙ ነው", "ዋጋ ደርሷል", "ዋጋ ተመርጧል"] : ["Sent", "Insurers reviewing", "Quotes received", "Quote chosen"];

  return (
    <>
      {isNew && (
        <Alert tone="success" title={am ? "ጥያቄዎ ተልኳል።" : "Your request has been sent."}>
          {am ? "ወደዚህ ገጽ ለመመለስ ይህን ቁጥር ያስቀምጡ፦ " : "Keep this number to come back to this page: "}
          <strong className="tabular">{request.ref}</strong>
        </Alert>
      )}

      <PageHeader
        icon={request.kind === "business" ? "building" : "list"}
        color={request.kind === "business" ? "violet" : "brand"}
        eyebrow={`${am ? "የዋጋ ጥያቄ" : "Quote request"} · ${request.ref}`}
        title={items.map((i) => lineName(i.line, lang)).join(" · ")}
        description={request.company ?? undefined}
        actions={
          <>
            {request.kind === "business" && <Badge tone="inverse">{am ? "ድርጅት" : "Business"}</Badge>}
            <ButtonGroup>
              <Link href={request.kind === "business" ? "/business" : `/compare/${items[0]?.line === "health" ? "health" : "motor"}`} className="btn">
                {am ? "እንደገና አወዳድር" : "Compare again"}
              </Link>
              <Link href="/track" className="btn">
                {am ? "ሌላ ጥያቄ" : "Find another"}
              </Link>
            </ButtonGroup>
          </>
        }
      >
        <Highlights
          items={[
            { label: t("ref", lang), value: request.ref },
            { label: am ? "የተላከበት" : "Sent", value: dateTime(request.created_at, lang) },
            {
              label: t("replyBy", lang),
              value: (
                <span className="inline-flex items-center gap-2">
                  {dateTime(request.deadline_at, lang)}
                  {overdue && <Badge tone="error">{t("overdue", lang)}</Badge>}
                </span>
              ),
            },
            { label: am ? "የተጠየቁ ድርጅቶች" : "Insurers asked", value: participants.length },
            { label: am ? "የደረሱ ዋጋዎች" : "Quotes received", value: quotes.length },
          ]}
        />
      </PageHeader>

      <Card>
        <div className="pt-3">
          <Path steps={steps} current={stage} />
        </div>
      </Card>

      <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid min-w-0 gap-3">
          {request.chosen_quote_id && (
            <Alert tone="info" title={am ? "ቀጣይ ደረጃ" : "What happens next"}>
              {am
                ? "የመረጡት ድርጅት ምርጫዎን በመግቢያው ላይ ያያል፤ ክፍያና ፖሊሲ ለማጠናቀቅ በስልክ ያገኝዎታል።"
                : "The insurer you chose sees your choice in its portal and will call you to take payment and issue the policy."}
            </Alert>
          )}
          {items.map((item) => {
            const itemQuotes = quotes.filter((q) => q.item_id === item.id);
            return (
              <Card
                key={item.id}
                title={`${am ? "የደረሱ ዋጋዎች" : "Quotes received"} (${itemQuotes.length})`}
                icon="chart"
                color="teal"
                actions={<span className="text-xs text-ink-soft">{lineName(item.line, lang)}</span>}
                flush
              >
                <p className="px-4 pb-3 text-ink-soft">{itemFacts(item, lang).join(" · ")}</p>
                {itemQuotes.length === 0 ? (
                  <div className="flex items-center gap-3 border-t border-line px-4 py-6 text-ink-soft">
                    <Icon name="clock" className="h-5 w-5" />
                    {am ? "እስካሁን ዋጋ አልደረሰም። ድርጅቶች ሲመልሱ እዚህ ይታያል።" : "No quotes yet. They appear here as insurers reply."}
                  </div>
                ) : (
                  <div className="overflow-x-auto border-t border-line">
                    <table className="data-table min-w-[680px]">
                      <thead>
                        <tr>
                          <th>{am ? "ድርጅት" : "Insurer"}</th>
                          <th>{am ? "ዓመታዊ ዓረቦን" : "Yearly premium"}</th>
                          <th>{t("excess", lang)}</th>
                          <th>{t("terms", lang)}</th>
                          <th>{t("validUntil", lang)}</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {itemQuotes.map((q, i) => {
                          const chosen = request.chosen_quote_id === q.id;
                          return (
                            <tr key={q.id} className={chosen ? "[&>td]:bg-success-soft!" : ""}>
                              <td className="font-semibold whitespace-nowrap">{name(q.insurer_id)}</td>
                              <td className="tabular whitespace-nowrap">
                                <span className="font-bold text-navy">{birr(q.premium, lang)}</span>
                                {i === 0 && itemQuotes.length > 1 && (
                                  <span className="ml-2">
                                    <Badge tone="success">{t("cheapest", lang)}</Badge>
                                  </span>
                                )}
                              </td>
                              <td>{q.excess ?? "—"}</td>
                              <td className="max-w-xs">{q.terms ?? "—"}</td>
                              <td className="tabular text-ink-soft">{dateTime(q.valid_until, lang)}</td>
                              <td className="text-right whitespace-nowrap">
                                {chosen ? (
                                  <span className="inline-flex items-center gap-1 font-semibold text-success">
                                    <Icon name="check" />
                                    {t("chosen", lang)}
                                  </span>
                                ) : (
                                  <form action={chooseQuoteAction}>
                                    <input type="hidden" name="ref" value={request.ref} />
                                    <input type="hidden" name="quote" value={q.id} />
                                    <button className="btn h-8! text-[13px]">{t("choose", lang)}</button>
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
              </Card>
            );
          })}
          <Card title={am ? "ዝርዝሮች" : "Details"} icon="list">
            <FieldGrid
              fields={[
                { label: t("ref", lang), value: request.ref },
                { label: am ? "ዓይነት" : "Type", value: request.kind === "business" ? (am ? "ድርጅት" : "Business") : am ? "ግለሰብ" : "Individual" },
                ...(request.company ? [{ label: am ? "ድርጅት" : "Company", value: request.company }] : []),
                { label: am ? "ስም" : "Name", value: request.customer_name },
                { label: am ? "ከተማ" : "City", value: request.city },
                { label: am ? "የተላከበት" : "Sent", value: dateTime(request.created_at, lang) },
                { label: t("replyBy", lang), value: dateTime(request.deadline_at, lang) },
                { label: am ? "የተጠየቁ ድርጅቶች" : "Insurers asked", value: participants.map((p) => (am ? p.name_am : p.name)).join(", ") },
                ...items.map((i) => ({ label: lineName(i.line, lang), value: itemFacts(i, lang).join(" · "), wide: true })),
              ]}
            />
          </Card>
        </div>

        <Card title={am ? "እንቅስቃሴ" : "Activity"} icon="clock" color="navy">
          <SectionBar>{am ? "የድርጅቶች ምላሽ" : "Insurer replies"}</SectionBar>
          <ul className="mt-3 grid gap-3">
            {participants.map((p) => {
              const late = overdue && (p.status === "sent" || p.status === "viewed");
              return (
                <li key={p.id} className="rounded border border-line p-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold">{am ? p.name_am : p.name}</span>
                    <Badge tone={late ? "error" : statusTone[p.status]}>{late ? t("overdue", lang) : t(`status_${p.status}`, lang)}</Badge>
                  </div>
                  <ol className="mt-2 grid gap-1 border-l-2 border-line pl-3 text-[13px] text-ink-soft">
                    <li>
                      {am ? "ተልኳል" : "Sent"} · {dateTime(request.created_at, lang)}
                    </li>
                    {p.viewed_at && (
                      <li>
                        {am ? "ተከፍቷል" : "Opened"} · {dateTime(p.viewed_at, lang)}
                      </li>
                    )}
                    {p.responded_at && (
                      <li className="text-ink">
                        {am ? "መልስ" : "Replied"} · {dateTime(p.responded_at, lang)}
                      </li>
                    )}
                    {p.decline_reason && <li className="text-error">{p.decline_reason}</li>}
                  </ol>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </>
  );
}
