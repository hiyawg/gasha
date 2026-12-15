import type { Metadata } from "next";
import Link from "next/link";
import { Noto_Sans_Ethiopic, Source_Sans_3 } from "next/font/google";
import { getLang, t } from "@/lib/i18n";
import { setLang } from "./actions";
import "./globals.css";

const latin = Source_Sans_3({ variable: "--font-latin", subsets: ["latin"] });
const ethiopic = Noto_Sans_Ethiopic({ variable: "--font-ethiopic", subsets: ["ethiopic"], weight: ["400", "600", "700"] });

export const metadata: Metadata = {
  title: "Gasha · ጋሻ",
  description: "Compare insurance in Ethiopia side by side and request quotes from several insurers at once.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const nav = [
    ["/compare/motor", t("navCompare", lang)],
    ["/business", t("navBusiness", lang)],
    ["/track", t("navTrack", lang)],
    ["/insurers", t("navInsurers", lang)],
  ] as const;

  return (
    <html lang={lang}>
      <body className={`${latin.variable} ${ethiopic.variable} min-h-screen antialiased`}>
        <div className="bg-accent-soft px-4 py-1.5 text-center text-sm text-ink">{t("demo", lang)}</div>
        <header className="border-b border-line bg-card">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <Link href="/" className="flex items-baseline gap-2 text-xl font-bold">
              <span className="text-teal">ጋሻ</span>
              <span>Gasha</span>
            </Link>
            <nav className="flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
              {nav.map(([href, label]) => (
                <Link key={href} href={href} className="hover:text-teal">
                  {label}
                </Link>
              ))}
            </nav>
            <form action={setLang} className="ml-auto">
              <input type="hidden" name="lang" value={lang === "am" ? "en" : "am"} />
              <button className="rounded border border-line px-3 py-1 text-sm hover:border-teal">{lang === "am" ? "English" : "አማርኛ"}</button>
            </form>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-1 px-4 py-6 text-sm text-ink-soft">
            <span>© 2026 Gasha</span>
            <Link href="/insurers#how-we-compare" className="hover:text-teal">
              {lang === "am" ? "እንዴት እናወዳድራለን" : "How we compare"}
            </Link>
            <Link href="/insurer" prefetch={false} className="hover:text-teal">
              {t("navPortal", lang)}
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
