import Link from "next/link";
import { notFound } from "next/navigation";
import { lineName } from "@/lib/describe";
import { dateTime } from "@/lib/format";
import { getLang } from "@/lib/i18n";
import { insurerInbox, listInsurers } from "@/lib/queries";
import { Badge, Card, Highlights, PageHeader, type BadgeTone } from "@/components/ui";

const label = { sent: "New", viewed: "Opened", quoted: "Quoted", declined: "Declined" } as const;
const tone: Record<keyof typeof label, BadgeTone> = { sent: "brand", viewed: "warning", quoted: "success", declined: "neutral" };

export default async function Inbox({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const insurer = (await listInsurers()).find((i) => i.id === id);
  if (!insurer) notFound();
  const lang = await getLang();
  const rows = await insurerInbox(id);
  const now = Date.now();
  const open = rows.filter((r) => r.status === "sent" || r.status === "viewed");
  const late = open.filter((r) => r.deadline_at < now);

  return (
    <>
      <PageHeader
        icon="inbox"
        color="orange"
        eyebrow="Insurer portal"
        title={insurer.name}
        actions={
          <Link href="/insurer" prefetch={false} className="btn">
            Switch insurer
          </Link>
        }
      >
        <Highlights
          items={[
            { label: "Waiting for a quote", value: open.length },
            { label: "Past the reply deadline", value: <span className={late.length ? "text-error" : ""}>{late.length}</span> },
            { label: "Quoted", value: rows.filter((r) => r.status === "quoted").length },
            { label: "All requests", value: rows.length },
          ]}
        />
      </PageHeader>

      <Card title={`Requests (${rows.length})`} icon="list" flush>
        <div className="overflow-x-auto border-t border-line">
          <table className="data-table min-w-[720px]">
            <thead>
              <tr>
                <th>Request</th>
                <th>Customer</th>
                <th>Cover</th>
                <th>Reply by</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const isLate = (r.status === "sent" || r.status === "viewed") && r.deadline_at < now;
                return (
                  <tr key={r.ref}>
                    <td className="tabular">
                      <Link href={`/insurer/${id}/${r.ref}`} prefetch={false} className="font-semibold text-brand hover:underline">
                        {r.ref}
                      </Link>
                      {r.is_sample && <span className="ml-2 text-xs text-ink-faint">sample</span>}
                    </td>
                    <td>
                      <span className="inline-flex flex-wrap items-center gap-2">
                        {r.company ?? r.customer_name}
                        {r.kind === "business" && <Badge tone="inverse">Business</Badge>}
                      </span>
                    </td>
                    <td className="text-ink-soft">{r.lines.split(",").map((l) => lineName(l, lang)).join(", ")}</td>
                    <td className={`tabular ${isLate ? "font-semibold text-error" : ""}`}>{dateTime(r.deadline_at, lang)}</td>
                    <td>
                      <Badge tone={isLate ? "error" : tone[r.status]}>{isLate ? "Late" : label[r.status]}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
