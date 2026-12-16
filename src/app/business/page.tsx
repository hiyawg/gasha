import { getLang, t } from "@/lib/i18n";
import { listInsurers } from "@/lib/queries";
import { BusinessLines } from "@/components/BusinessLines";
import { ContactFields } from "@/components/ContactFields";
import { requestBusinessQuotes } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/ActionForm";

export default async function BusinessPage() {
  const lang = await getLang();
  const am = lang === "am";
  const insurers = await listInsurers();

  return (
    <ActionForm action={requestBusinessQuotes} className="space-y-8">
      <section className="max-w-3xl space-y-2">
        <h1 className="text-3xl font-bold">{t("businessCta", lang)}</h1>
        <p className="text-ink-soft">
          {am
            ? "የሚያስፈልጓችሁን መድኖች ሁሉ ምረጡ፣ የተሽከርካሪና የሠራተኞች ዝርዝር ለጥፉ፣ እና በአንድ ጥያቄ ለብዙ ድርጅቶች ላኩ። ድርጅቶች በ5 ቀን ውስጥ ይመልሳሉ፤ ሐሳቦቹን ጎን ለጎን ታወዳድራላችሁ።"
            : "Tick every cover you need, paste your vehicle and staff lists, and send one request to several insurers. They reply within 5 days and you compare the proposals side by side."}
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">{am ? "1. የሚያስፈልጉ መድኖች" : "1. The cover you need"}</h2>
        <BusinessLines lang={lang} />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">{am ? "2. የሚጠየቁ ድርጅቶች" : "2. Insurers to ask"}</h2>
        <div className="grid gap-2 sm:grid-cols-3">
          {insurers.map((i) => (
            <label key={i.id} className="flex items-center gap-2 rounded-lg border border-line bg-card p-3">
              <input type="checkbox" name="insurer" value={i.id} defaultChecked />
              <span>{am ? i.name_am : i.name}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-lg border border-line bg-card p-5">
        <h2 className="text-xl font-bold">{am ? "3. የድርጅቱ መረጃ" : "3. Your company"}</h2>
        <ContactFields lang={lang} business />
        <SubmitButton label={t("send", lang)} pendingLabel={am ? "በመላክ ላይ…" : "Sending…"} />
      </section>
    </ActionForm>
  );
}
