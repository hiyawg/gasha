import type { Lang } from "@/lib/catalog";
import { t } from "@/lib/i18n";

export function ContactFields({ lang, business = false }: { lang: Lang; business?: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {business && (
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-sm font-semibold">{lang === "am" ? "የድርጅቱ ስም" : "Company name"}</span>
          <input name="company" required autoComplete="organization" />
        </label>
      )}
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">{business ? (lang === "am" ? "የተጠሪ ሰው ስም" : "Contact person") : t("fullName", lang)}</span>
        <input name="name" required autoComplete="name" />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">{t("phone", lang)}</span>
        <input name="phone" required inputMode="tel" autoComplete="tel" placeholder="09__ ___ ___" />
      </label>
      {business && (
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">{lang === "am" ? "ኢሜይል" : "Email"}</span>
          <input name="email" type="email" autoComplete="email" />
        </label>
      )}
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">{t("city", lang)}</span>
        <input name="city" defaultValue={lang === "am" ? "አዲስ አበባ" : "Addis Ababa"} />
      </label>
      <label className="flex items-start gap-2 text-sm sm:col-span-2">
        <input type="checkbox" name="consent" required className="mt-1" />
        <span>{t("consent", lang)}</span>
      </label>
    </div>
  );
}
