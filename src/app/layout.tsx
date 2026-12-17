import type { Metadata } from "next";
import { Noto_Sans_Ethiopic, Source_Sans_3 } from "next/font/google";
import { getLang } from "@/lib/i18n";
import "./globals.css";

const latin = Source_Sans_3({ variable: "--font-latin", subsets: ["latin"] });
const ethiopic = Noto_Sans_Ethiopic({ variable: "--font-ethiopic", subsets: ["ethiopic"], weight: ["400", "600", "700"] });

export const metadata: Metadata = {
  title: "Gasha · ጋሻ",
  description: "Compare insurance in Ethiopia side by side and request quotes from several insurers at once.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang}>
      <body className={`${latin.variable} ${ethiopic.variable} min-h-screen antialiased`}>{children}</body>
    </html>
  );
}
