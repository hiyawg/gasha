import Link from "next/link";
import { notFound } from "next/navigation";
import { lineName } from "@/lib/describe";
import { dateTime } from "@/lib/format";
import { getLang } from "@/lib/i18n";
import { insurerInbox, listInsurers } from "@/lib/queries";

const label = { sent: "New", viewed: "Opened", quoted: "Quoted", declined: "Declined" } as const;
const style = { sent: "bg-accent-soft text-accent", viewed: "bg-paper text-ink-soft", quoted: "bg-teal-soft text-teal", declined: "bg-bad-soft text-bad" } as const;

export default async function Inbox({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const insurer = (await listInsurers()).find((i) => i.id === id);
  if (!insurer) notFound();
  const lang = await getLang();
  const rows = await insurerInbox(id);
  const now = Date.now();
  const open = rows.filter((r) => r.status === "sent" || r.status === "viewed");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-ink-soft">Insurer portal</p>
        <h1 className="text-3xl font-bold">{insurer.name}</h1>
        <p className="text-ink-soft">
          {open.length} waiting for a quote · {open.filter((r) => r.deadline_at < now).length} past the reply deadline
        </p>
      </div>
      <div className="overflow-x-auto rounded-lg border border-line bg-card">
        <table className="w-full min-w-[640px] text-left text-[15px]">
          <thead className="bg-paper text-sm text-ink-soft">
            <tr>
              <th className="p-3 font-semibold">Request</th>
              <th className="p-3 font-semibold">Customer</th>
              <th className="p-3 font-semibold">Cover</th>
              <th className="p-3 font-semibold">Reply by</th>
              <th className="p-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const late = (r.status === "sent" || r.status === "viewed") && r.deadline_at < now;
              return (
                <tr key={r.ref} className="border-t border-line">
                  <td className="tabular p-3">
                    <Link href={`/insurer/${id}/${r.ref}`} className="font-semibold text-teal hover:underline">
                      {r.ref}
                    </Link>
                    {r.is_sample ? <span className="ml-2 text-xs text-ink-soft">sample</span> : null}
                  </td>
                  <td className="p-3">
                    {r.company ?? r.customer_name}
                    {r.kind === "business" && <span className="ml-2 rounded bg-ink px-1.5 py-0.5 text-xs text-white">Business</span>}
                  </td>
                  <td className="p-3 text-sm">{r.lines.split(",").map((l) => lineName(l, lang)).join(", ")}</td>
                  <td className={`tabular p-3 text-sm ${late ? "font-semibold text-bad" : ""}`}>{dateTime(r.deadline_at, lang)}</td>
                  <td className="p-3">
                    <span className={`rounded px-2 py-0.5 text-xs font-semibold ${style[r.status]}`}>{late ? "Late" : label[r.status]}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
