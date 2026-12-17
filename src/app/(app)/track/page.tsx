import { getLang, t } from "@/lib/i18n";
import { findRequest } from "@/app/actions";
import { Card, PageHeader } from "@/components/ui";

export default async function TrackLookup() {
  const lang = await getLang();
  const am = lang === "am";
  return (
    <>
      <PageHeader
        icon="search"
        color="teal"
        eyebrow={am ? "የዋጋ ጥያቄዎች" : "Quote requests"}
        title={t("navTrack", lang)}
        description={am ? "ጥያቄ ሲልኩ የተሰጠዎትን ቁጥር ያስገቡ።" : "Enter the number you got when you sent your request."}
      />
      <Card title={am ? "ጥያቄ ፈልግ" : "Find a request"} icon="search" color="teal" className="max-w-xl">
        <form action={findRequest} className="grid gap-2">
          <label htmlFor="track-ref" className="field-label">
            {t("ref", lang)}
          </label>
          <div className="flex gap-2">
            <input id="track-ref" name="ref" required placeholder="G-AB3CD7E" className="uppercase" />
            <button className="btn btn-brand">{t("find", lang)}</button>
          </div>
        </form>
      </Card>
    </>
  );
}
