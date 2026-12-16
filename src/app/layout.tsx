import type { Metadata } from "next";
import Link from "next/link";
import { Noto_Sans_Ethiopic, Source_Sans_3 } from "next/font/google";
import { getLang, t } from "@/lib/i18n";
import { NavTabs } from "@/components/NavTabs";
import { Assistant, AssistantToggle } from "@/components/Assistant";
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
    { href: "/quote/motor", label: t("navCompare", lang), match: "/quote|/compare" },
    { href: "/business", label: t("navBusiness", lang), match: "/business" },
    { href: "/track", label: t("navTrack", lang), match: "/track" },
    { href: "/insurers", label: t("navInsurers", lang), match: "/insurers" },
    { href: "/insurer", label: t("navPortal", lang), match: "/insurer" },
  ];

  return (
    <html lang={lang}>
      <body className={`${latin.variable} ${ethiopic.variable} min-h-screen antialiased`}>
        <header className="sticky top-0 z-20 bg-card shadow-[0_2px_3px_rgba(0,0,0,0.1)]">
          {/* Global header */}
          <div className="flex h-12 items-center gap-4 border-b border-line px-4">
            <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Gasha home">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand text-white">
                <Icon name="shield" className="h-[18px] w-[18px]" />
              </span>
            </Link>
            <form action={findRequest} className="mx-auto hidden w-full max-w-xl md:block">
              <label className="relative block">
                <span className="sr-only">{t("navTrack", lang)}</span>
                <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-faint" />
                <input name="ref" required placeholder={am ? "የጥያቄ ቁጥር ይፈልጉ…" : "Search request numbers…"} className="h-8! py-0! pl-9!" />
              </label>
            </form>
            <div className="ml-auto flex items-center gap-1 md:ml-0">
              <AssistantToggle label={am ? "የጋሻ ረዳት" : "Gasha Assistant"} />
              <form action={setLang}>
                <input type="hidden" name="lang" value={am ? "en" : "am"} />
                <button className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold text-ink-soft hover:bg-canvas hover:text-brand" title={am ? "Switch to English" : "ወደ አማርኛ ቀይር"}>
                  <Icon name="globe" className="h-[18px] w-[18px]" />
                  {am ? "EN" : "አማ"}
                </button>
              </form>
            </div>
          </div>
          {/* App navigation */}
          <div className="flex h-10 items-center gap-3 pl-3">
            <span className="flex shrink-0 items-center gap-2.5 pr-3">
              <Icon name="grid" className="h-5 w-5 text-ink-soft" />
              <span className="text-[17px] font-bold">Gasha</span>
            </span>
            <NavTabs tabs={tabs} />
          </div>
        </header>

        <div className="flex items-start">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 border-b border-warning/30 bg-warning-soft px-4 py-1.5 text-[13px] text-ink">
              <Icon name="alert" className="h-4 w-4 shrink-0 text-warning" />
              {t("demo", lang)}
            </p>
            <main className="grid gap-3 px-3 py-3 sm:px-4">{children}</main>
            <footer className="flex flex-wrap gap-x-6 gap-y-1 px-4 pt-2 pb-8 text-[13px] text-ink-soft">
              <span>© 2026 Gasha</span>
              <Link href="/insurers#how-we-compare" className="hover:text-brand">
                {am ? "እንዴት እናወዳድራለን" : "How we compare"}
              </Link>
              <Link href="/insurer" prefetch={false} className="hover:text-brand">
                {t("navPortal", lang)}
              </Link>
            </footer>
          </div>
          <Assistant lang={lang} />
        </div>
      </body>
    </html>
  );
}
