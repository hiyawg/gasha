import type { Lang } from "@/lib/catalog";
import { t } from "@/lib/i18n";

function Required() {
  return (
    <abbr title="required" className="mr-0.5 text-error no-underline">
      *
    </abbr>
  );
}

export function ContactFields({ lang, business = false }: { lang: Lang; business?: boolean }) {
  const am = lang === "am";
  return (
    <div className={business ? "grid gap-4" : "grid gap-4 sm:grid-cols-2"}>
      {business && (
        <label className="block sm:col-span-2">
          <span className="field-label">
            <Required />
            {am ? "የድርጅቱ ስም" : "Company name"}
          </span>
          <input name="company" required autoComplete="organization" />
        </label>
      )}
      <label className="block">
        <span className="field-label">
          <Required />
          {business ? (am ? "የተጠሪ ሰው ስም" : "Contact person") : t("fullName", lang)}
        </span>
        <input name="name" required autoComplete="name" />
      </label>
      <label className="block">
        <span className="field-label">
          <Required />
          {t("phone", lang)}
        </span>
        <input name="phone" required inputMode="tel" autoComplete="tel" placeholder="09__ ___ ___" />
      </label>
      {business && (
        <label className="block">
          <span className="field-label">{am ? "ኢሜይል" : "Email"}</span>
          <input name="email" type="email" autoComplete="email" />
        </label>
      )}
      <label className="block">
        <span className="field-label">{t("city", lang)}</span>
        <input name="city" defaultValue={am ? "አዲስ አበባ" : "Addis Ababa"} />
      </label>
      <label className="flex items-start gap-2 sm:col-span-2">
        <input type="checkbox" name="consent" required className="mt-0.5" />
        <span>{t("consent", lang)}</span>
      </label>
    </div>
  );
}
