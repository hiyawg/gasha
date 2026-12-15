import Link from "next/link";
import { notFound } from "next/navigation";
import { itemFacts, lineName } from "@/lib/describe";
import { birr, dateTime } from "@/lib/format";
import { getLang } from "@/lib/i18n";
import { getRequest, markViewed } from "@/lib/queries";
import { declineAction, submitQuoteAction } from "@/app/actions";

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

  return (
    <div className="space-y-6">
      <Link href={`/insurer/${id}`} className="text-sm text-teal hover:underline">
        ← {me.name} inbox
      </Link>

      {sent && <p className="rounded-lg border border-teal bg-teal-soft p-3 font-semibold text-teal">Quote sent. The customer can see it now.</p>}
      {chosenMine && (
        <p className="rounded-lg border border-accent bg-accent-soft p-3 font-semibold">
          The customer chose your quote. Call {request.phone} to take payment and issue the policy.
        </p>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-line bg-card p-4">
          <p className="tabular text-sm text-ink-soft">{request.ref}</p>
          <h1 className="text-2xl font-bold">{request.company ?? request.customer_name}</h1>
          <p className="mt-2 text-[15px]">
            {request.company && `${request.customer_name} · `}
            {request.phone}
            {request.email && ` · ${request.email}`}
            {request.city && ` · ${request.city}`}
          </p>
        </div>
        <div className="rounded-lg border border-line bg-card p-4">
          <p className="text-sm text-ink-soft">Reply by</p>
          <p className={`text-2xl font-bold ${Date.now() > request.deadline_at && me.status !== "quoted" ? "text-bad" : ""}`}>{dateTime(request.deadline_at, lang)}</p>
          <p className="mt-2 text-sm text-ink-soft">Your reply time is published on the insurer scorecard.</p>
        </div>
      </section>

      <form action={submitQuoteAction} className="space-y-4">
        <input type="hidden" name="insurer" value={id} />
        <input type="hidden" name="ref" value={request.ref} />
        {items.map((item) => {
          const rows = Array.isArray(item.details.rows) ? (item.details.rows as string[][]) : [];
          const existing = mine.find((q) => q.item_id === item.id);
          return (
            <fieldset key={item.id} className="space-y-3 rounded-lg border border-line bg-card p-4">
              <input type="hidden" name="item" value={item.id} />
              <legend className="px-1 text-lg font-bold">{lineName(item.line, "en")}</legend>
              <p className="text-[15px]">{itemFacts(item, "en").join(" · ")}</p>
              {me.product_id && <p className="text-sm text-ink-soft">Customer compared your product {me.product_id} on Gasha.</p>}
              {rows.length > 0 && (
                <div className="max-h-56 overflow-auto rounded border border-line">
                  <table className="w-full text-sm">
                    <tbody>
                      {rows.map((r, i) => (
                        <tr key={i} className="border-t border-line first:border-t-0">
                          {r.map((c, j) => (
                            <td key={j} className="px-2 py-1">
                              {c}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-1 block text-sm font-semibold">Yearly premium (ETB)</span>
                  <input name={`premium:${item.id}`} inputMode="numeric" defaultValue={existing?.premium} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-semibold">Excess</span>
                  <input name={`excess:${item.id}`} defaultValue={existing?.excess ?? ""} placeholder="e.g. 10% of claim, min ETB 3,000" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-semibold">Conditions</span>
                  <input name={`terms:${item.id}`} defaultValue={existing?.terms ?? ""} placeholder="e.g. inspection before cover starts" />
                </label>
              </div>
              {existing && <p className="text-sm text-ink-soft">Last sent: {birr(existing.premium, "en")}. Sending again replaces it.</p>}
            </fieldset>
          );
        })}
        <div className="flex flex-wrap items-end gap-4">
          <label className="block w-40">
            <span className="mb-1 block text-sm font-semibold">Quote valid for (days)</span>
            <input name="valid_days" type="number" defaultValue={30} min={1} max={180} />
          </label>
          <button className="rounded-md bg-teal px-5 py-2.5 font-semibold text-white hover:bg-ink">Send quote</button>
        </div>
      </form>

      {me.status !== "quoted" && me.status !== "declined" && (
        <form action={declineAction} className="flex flex-wrap items-end gap-3 rounded-lg border border-line bg-card p-4">
          <input type="hidden" name="insurer" value={id} />
          <input type="hidden" name="ref" value={request.ref} />
          <label className="block min-w-60 flex-1">
            <span className="mb-1 block text-sm font-semibold">Can&apos;t quote? Tell the customer why</span>
            <input name="reason" placeholder="e.g. we don't insure taxis older than 10 years" />
          </label>
          <button className="rounded-md border border-bad px-4 py-2 font-semibold text-bad hover:bg-bad hover:text-white">Decline</button>
        </form>
      )}
    </div>
  );
}
