import Link from "next/link";
import { getLang } from "@/lib/i18n";
import { listInsurers } from "@/lib/queries";

export default async function PortalHome() {
  const lang = await getLang();
  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-3xl font-bold">Insurer portal</h1>
      <p className="text-ink-soft">
        Demo sign-in: pick an insurer to see its inbox. A real launch gives each insurer its own staff accounts.
      </p>
      <ul className="grid gap-2">
        {(await listInsurers()).map((i) => (
          <li key={i.id}>
            <Link href={`/insurer/${i.id}`} className="block rounded-lg border border-line bg-card p-4 font-semibold hover:border-teal">
              {lang === "am" ? i.name_am : i.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
