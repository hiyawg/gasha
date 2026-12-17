import { notFound } from "next/navigation";
import { isRetailLine } from "@/lib/catalog";
import { getLang } from "@/lib/i18n";
import { QuoteWizard } from "@/components/QuoteWizard";

export default async function QuotePage({ params }: { params: Promise<{ line: string }> }) {
  const { line } = await params;
  if (!isRetailLine(line)) notFound();
  const lang = await getLang();
  return <QuoteWizard lang={lang} line={line} />;
}
