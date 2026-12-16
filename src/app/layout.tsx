import type { Metadata } from "next";
import Link from "next/link";
import { Noto_Sans_Ethiopic, Source_Sans_3 } from "next/font/google";
import { getLang, t } from "@/lib/i18n";
import { NavTabs } from "@/components/NavTabs";
import { Icon } from "@/components/ui";
import { findRequest, setLang } from "./actions";
import "./globals.css";

const latin = Source_Sans_3({ variable: "--font-latin", subsets: ["latin"] });
const ethiopic = Noto_Sans_Ethiopic({ variable: "--font-ethiopic", subsets: ["ethiopic"], weight: ["400", "600", "700"] });

export const metadata: Metadata = {
  title: "Gasha · ጋሻ",
  description: "Compare insurance in Ethiopia side by side and request quotes from several insurers at once.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const am = lang === "am";
  const tabs = [
    { href: "/", label: am ? "መነሻ" : "Home", match: "/" },
    { href: "/compare/motor", label: t("navCompare", lang), match: "/compare" },
    { href: "/business", label: t("navBusiness", lang), match: "/business" },
    { href: "/track", label: t("navTrack", lang), match: "/track" },
    { href: "/insurers", label: t("navInsurers", lang), match: "/insurers" },
    { href: "/insurer", label: t("navPortal", lang), match: "/insurer" },
  ];

  return (
    <html lang={lang}>
      <body className={`${latin.variable} ${ethiopic.variable} min-h-screen antialiased`}>
        <header className="sticky top-0 z-20 bg-card shadow-[0_2px_3px_rgba(0,0,0,0.08)]">
          {/* Global header */}
          <div className="border-b border-line">
            <div className="mx-auto flex h-12 max-w-7xl items-center gap-4 px-4">
              <Link href="/" className="flex shrink-0 items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-brand text-white">
                  <Icon name="shield" className="h-5 w-5" />
                </span>
                <span className="text-[17px] font-bold">
                  Gasha <span className="font-semibold text-brand">ጋሻ</span>
                </span>
              </Link>
              <form action={findRequest} className="mx-auto hidden w-full max-w-md md:block">
                <label className="relative block">
                  <span className="sr-only">{t("navTrack", lang)}</span>
                  <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-faint" />
                  <input name="ref" required placeholder={am ? "የጥያቄ ቁጥር ይፈልጉ፣ ለምሳሌ G-AB3CD7E" : "Search a request number, e.g. G-AB3CD7E"} className="bg-canvas! pl-9!" />
                </label>
              </form>
              <form action={setLang} className="ml-auto md:ml-0">
                <input type="hidden" name="lang" value={am ? "en" : "am"} />
                <button className="btn h-8! px-3! text-sm">
                  <Icon name="globe" className="h-4 w-4" />
                  {am ? "English" : "አማርኛ"}
                </button>
              </form>
            </div>
          </div>
          {/* App navigation */}
          <div className="mx-auto flex max-w-7xl items-center gap-4 px-4">
            <span className="hidden shrink-0 text-[15px] font-bold lg:block">{am ? "የመድን ገበያ" : "Insurance Marketplace"}</span>
            <NavTabs tabs={tabs} />
          </div>
        </header>

        <div className="border-b border-warning/30 bg-warning-soft">
          <p className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-1.5 text-[13px] text-ink">
            <Icon name="alert" className="h-4 w-4 shrink-0 text-warning" />
            {t("demo", lang)}
          </p>
        </div>

        <main className="mx-auto grid max-w-7xl gap-4 px-4 py-4">{children}</main>

        <footer className="mx-auto flex max-w-7xl flex-wrap gap-x-6 gap-y-1 px-4 pt-2 pb-8 text-[13px] text-ink-soft">
          <span>© 2026 Gasha</span>
          <Link href="/insurers#how-we-compare" className="hover:text-brand">
            {am ? "እንዴት እናወዳድራለን" : "How we compare"}
          </Link>
          <Link href="/insurer" prefetch={false} className="hover:text-brand">
            {t("navPortal", lang)}
          </Link>
        </footer>
      </body>
    </html>
  );
}
