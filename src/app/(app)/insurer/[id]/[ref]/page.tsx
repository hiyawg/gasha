import Link from "next/link";
import { notFound } from "next/navigation";
import { itemFacts, lineName } from "@/lib/describe";
import { birr, dateTime } from "@/lib/format";
import { getLang } from "@/lib/i18n";
import { getRequest, markViewed } from "@/lib/queries";
import { declineAction, submitQuoteAction } from "@/app/actions";
import { Alert, Badge, ButtonGroup, Card, FieldGrid, Highlights, PageHeader, SectionBar } from "@/components/ui";

export default async function InsurerRequest({ params, searchParams }: { params: Promise<{ id: string; ref: string }>; searchParams: Promise<{ sent?: string }> }) {
  const { id, ref } = await params;
  const { sent } = await searchParams;
  const found = await getRequest(ref);
  const me = found?.participants.find((p) => p.id === id);
  if (!found || !me) notFound();
  if (me.status === "sent") await markViewed(id, found.request.id);
  const lang = await getLang();
  const { request, items, quotes } = found;
  const mine = quotes.filter((q) => q.insurer_id === id);
  const chosenMine = mine.some((q) => q.id === request.chosen_quote_id);
  const late = Date.now() > request.deadline_at && me.status !== "quoted" && me.status !== "declined";

  return (
    <>
      <nav className="text-[13px] text-ink-soft" aria-label="Breadcrumb">
        <Link href="/insurer" prefetch={false} className="hover:text-brand">
          Insurer portal
        </Link>
        {" › "}
        <Link href={`/insurer/${id}`} prefetch={false} className="hover:text-brand">
          {me.name}
        </Link>
        {" › "}
        <span className="text-ink">{request.ref}</span>
      </nav>

      {sent && <Alert tone="success" title="Quote sent">The customer can see it on their tracking page now.</Alert>}
      {chosenMine && (
        <Alert tone="warning" title="The customer chose your quote">
          Call {request.phone} to take payment and issue the policy.
        </Alert>
      )}

      <PageHeader
        icon={request.kind === "business" ? "building" : "users"}
        color={request.kind === "business" ? "violet" : "teal"}
        eyebrow={`Quote request · ${request.ref}`}
        title={request.company ?? request.customer_name}
        actions={
          <>
            {request.kind === "business" && <Badge tone="inverse">Business</Badge>}
            {request.is_sample && <Badge>Sample</Badge>}
            <ButtonGroup>
              <Link href={`/insurer/${id}`} prefetch={false} className="btn">
                Inbox
              </Link>
              <Link href={`/track/${request.ref}`} className="btn">
                Customer&apos;s view
              </Link>
            </ButtonGroup>
          </>
        }
      >
        <Highlights
          items={[
            ...(request.company ? [{ label: "Contact", value: request.customer_name }] : []),
            { label: "Phone", value: request.phone },
            ...(request.email ? [{ label: "Email", value: request.email }] : []),
            { label: "City", value: request.city ?? "—" },
            { label: "Received", value: dateTime(request.created_at, lang) },
            {
              label: "Reply by",
              value: (
                <span className={`inline-flex items-center gap-2 ${late ? "text-error" : ""}`}>
                  {dateTime(request.deadline_at, lang)}
                  {late && <Badge tone="error">Late</Badge>}
                </span>
              ),
            },
          ]}
        />
      </PageHeader>

      <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1fr)_320px]">
        <form action={submitQuoteAction} className="grid min-w-0 gap-3">
          <input type="hidden" name="insurer" value={id} />
          <input type="hidden" name="ref" value={request.ref} />
          {items.map((item) => {
            const rows = Array.isArray(item.details.rows) ? (item.details.rows as string[][]) : [];
            const existing = mine.find((q) => q.item_id === item.id);
            return (
              <Card key={item.id} title={lineName(item.line, "en")} icon="shield" actions={existing && <Badge tone="success">Quoted {birr(existing.premium, "en")}</Badge>}>
                <input type="hidden" name="item" value={item.id} />
                <p>{itemFacts(item, "en").join(" · ")}</p>
                {me.product_id && <p className="mt-1 text-[13px] text-ink-soft">The customer compared your product {me.product_id} on Gasha.</p>}
                {rows.length > 0 && (
                  <div className="mt-3 max-h-56 overflow-auto rounded border border-line">
                    <table className="data-table text-[13px]">
                      <tbody>
                        {rows.map((r, i) => (
                          <tr key={i}>
                            {r.map((c, j) => (
                              <td key={j} className="py-1.5!">
                                {c}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <label className="block">
                    <span className="field-label">Yearly premium (ETB)</span>
                    <input name={`premium:${item.id}`} inputMode="numeric" defaultValue={existing?.premium} />
                  </label>
                  <label className="block">
                    <span className="field-label">Excess</span>
                    <input name={`excess:${item.id}`} defaultValue={existing?.excess ?? ""} placeholder="e.g. 10% of claim, min ETB 3,000" />
                  </label>
                  <label className="block">
                    <span className="field-label">Conditions</span>
                    <input name={`terms:${item.id}`} defaultValue={existing?.terms ?? ""} placeholder="e.g. inspection before cover starts" />
                  </label>
                </div>
                {existing && <p className="mt-2 text-[13px] text-ink-soft">Sending again replaces the quote the customer sees.</p>}
              </Card>
            );
          })}
          <Card>
            <div className="flex flex-wrap items-end justify-between gap-4 pt-3">
              <label className="block w-44">
                <span className="field-label">Quote valid for (days)</span>
                <input name="valid_days" type="number" defaultValue={30} min={1} max={180} />
              </label>
              <button className="btn btn-brand min-w-36">{mine.length ? "Update quote" : "Send quote"}</button>
            </div>
          </Card>
        </form>

        <div className="grid content-start gap-4">
          <Card title="Details" icon="list" color="navy">
            <FieldGrid
              fields={[
                ...(request.company ? [{ label: "Company", value: request.company }] : []),
                { label: request.company ? "Contact person" : "Customer", value: request.customer_name },
                { label: "Phone", value: request.phone },
                ...(request.email ? [{ label: "Email", value: request.email }] : []),
                { label: "City", value: request.city },
                { label: "Your status", value: me.status === "sent" ? "New" : me.status[0].toUpperCase() + me.status.slice(1) },
              ].map((f) => ({ ...f, wide: true }))}
            />
            <div className="mt-4">
              <SectionBar>Your reply time counts</SectionBar>
              <p className="mt-2 text-ink-soft">Reply rate, on-time rate and typical reply time are published on the insurer scorecard that customers see.</p>
            </div>
          </Card>
          {me.status !== "quoted" && me.status !== "declined" && (
            <Card title="Can't quote?" icon="alert" color="rose">
              <form action={declineAction} className="grid gap-3">
                <input type="hidden" name="insurer" value={id} />
                <input type="hidden" name="ref" value={request.ref} />
                <label className="block">
                  <span className="field-label">Tell the customer why</span>
                  <textarea name="reason" rows={3} placeholder="e.g. we don't insure taxis older than 10 years" />
                </label>
                <button className="btn btn-destructive justify-self-start">Decline request</button>
              </form>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
