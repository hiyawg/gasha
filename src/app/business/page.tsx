import { getLang, t } from "@/lib/i18n";
import { listInsurers } from "@/lib/queries";
import { BusinessLines } from "@/components/BusinessLines";
import { ContactFields } from "@/components/ContactFields";
import { requestBusinessQuotes } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/ActionForm";
import { Card, Highlights, PageHeader } from "@/components/ui";

export default async function BusinessPage() {
  const lang = await getLang();
  const am = lang === "am";
  const insurers = await listInsurers();

  return (
    <>
      <PageHeader
        icon="building"
        color="violet"
        eyebrow={am ? "ለድርጅቶች" : "For businesses"}
        title={t("businessCta", lang)}
        description={
          am
            ? "የሚያስፈልጓችሁን መድኖች ሁሉ ምረጡ፣ የተሽከርካሪና የሠራተኞች ዝርዝር ለጥፉ፣ እና በአንድ ጥያቄ ለብዙ ድርጅቶች ላኩ። ሐሳቦቹን ጎን ለጎን ታወዳድራላችሁ።"
            : "Tick every cover you need, paste your vehicle and staff lists, and send one request to several insurers. You compare the proposals side by side."
        }
      >
        <Highlights
          items={[
            { label: am ? "የመልስ ጊዜ" : "Reply time", value: am ? "5 ቀናት" : "5 days" },
            { label: am ? "የሚገኙ ድርጅቶች" : "Insurers available", value: insurers.length },
            { label: am ? "ዝርዝሮች" : "Lists", value: am ? "ከኤክሴል ይለጥፉ" : "Paste from Excel" },
          ]}
        />
      </PageHeader>

      <ActionForm action={requestBusinessQuotes} className="grid items-start gap-4 lg:grid-cols-3">
        <Card title={am ? "1. የሚያስፈልጉ መድኖች" : "1. The cover you need"} icon="shield" className="lg:col-span-2">
          <BusinessLines lang={lang} />
        </Card>

        <div className="grid content-start gap-4">
          <Card title={am ? "2. የሚጠየቁ ድርጅቶች" : "2. Insurers to ask"} icon="users" color="navy">
            <ul className="grid gap-2">
              {insurers.map((i) => (
                <li key={i.id}>
                  <label className="flex cursor-pointer items-center gap-2 rounded border border-line px-3 py-2 hover:border-brand has-[:checked]:border-brand has-[:checked]:bg-brand-soft/50">
                    <input type="checkbox" name="insurer" value={i.id} defaultChecked />
                    <span className="font-semibold">{am ? i.name_am : i.name}</span>
                  </label>
                </li>
              ))}
            </ul>
          </Card>

          <Card title={am ? "3. የድርጅቱ መረጃ" : "3. Your company"} icon="building" color="violet">
            <ContactFields lang={lang} business />
            <div className="mt-4 flex justify-end">
              <SubmitButton label={t("send", lang)} pendingLabel={am ? "በመላክ ላይ…" : "Sending…"} />
            </div>
          </Card>
        </div>
      </ActionForm>
    </>
  );
}
