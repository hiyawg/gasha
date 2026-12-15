import { getLang, t } from "@/lib/i18n";
import { findRequest } from "@/app/actions";

export default async function TrackLookup() {
  const lang = await getLang();
  return (
    <div className="max-w-md space-y-4">
      <h1 className="text-3xl font-bold">{t("navTrack", lang)}</h1>
      <p className="text-ink-soft">
        {lang === "am" ? "ጥያቄ ሲልኩ የተሰጠዎትን ቁጥር ያስገቡ፣ ለምሳሌ G-AB3CD7E።" : "Enter the number you got when you sent your request, for example G-AB3CD7E."}
      </p>
      <form action={findRequest} className="flex gap-2">
        <input name="ref" required aria-label={t("ref", lang)} placeholder="G-" className="uppercase" />
        <button className="rounded-md bg-ink px-4 font-semibold text-white hover:bg-teal">{t("find", lang)}</button>
      </form>
    </div>
  );
}
