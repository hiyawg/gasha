import Link from "next/link";
import { getLang } from "@/lib/i18n";
import { listInsurers } from "@/lib/queries";
import { Card, IconTile, PageHeader } from "@/components/ui";

export default async function PortalHome() {
  const lang = await getLang();
  const insurers = await listInsurers();
  return (
    <>
      <PageHeader
        icon="inbox"
        color="orange"
        eyebrow="Insurer portal"
        title="Choose your company"
        description="Demo sign-in: pick an insurer to see its inbox. A real launch gives each insurer its own staff accounts."
      />
      <Card title="Insurers" icon="users" color="navy" className="max-w-3xl">
        <ul className="grid gap-2 sm:grid-cols-2">
          {insurers.map((i) => (
            <li key={i.id}>
              <Link href={`/insurer/${i.id}`} className="group flex items-center gap-3 rounded border border-line p-3 hover:border-brand hover:bg-brand-soft/40">
                <IconTile name="building" color="orange" size="sm" />
                <span className="flex-1 font-semibold group-hover:text-brand">{lang === "am" ? i.name_am : i.name}</span>
                <span className="text-ink-faint group-hover:text-brand" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
