import { cookies } from "next/headers";
import type { Lang, Text } from "./catalog";

export async function getLang(): Promise<Lang> {
  const c = (await cookies()).get("lang")?.value;
  return c === "en" ? "en" : "am";
}

export function tx(text: Text, lang: Lang) {
  return text[lang];
}

// UI strings. Amharic should be reviewed by a native speaker before launch.
const dict = {
  tagline: { en: "Compare insurance in Ethiopia, side by side", am: "በኢትዮጵያ መድንን ጎን ለጎን ያወዳድሩ" },
  heroSub: {
    en: "See what each policy actually covers, what it leaves out, and what it costs. Ask several insurers at once and follow every reply in one place.",
    am: "እያንዳንዱ ፖሊሲ በእርግጥ የሚሸፍነውን፣ የሚተወውንና ዋጋውን ይዩ። ብዙ መድን ድርጅቶችን በአንድ ጊዜ ይጠይቁ፣ ሁሉንም መልሶች በአንድ ቦታ ይከታተሉ።",
  },
  navCompare: { en: "Compare", am: "አወዳድር" },
  navBusiness: { en: "For businesses", am: "ለድርጅቶች" },
  navTrack: { en: "Track a request", am: "ጥያቄ ይከታተሉ" },
  navInsurers: { en: "Insurer scorecard", am: "የመድን ድርጅቶች ውጤት" },
  navPortal: { en: "Insurer portal", am: "የመድን ድርጅት መግቢያ" },
  demo: {
    en: "Demo: the insurers, products and prices on this site are samples, not real offers.",
    am: "ሙከራ፦ በዚህ ገጽ ያሉት መድን ድርጅቶች፣ ምርቶችና ዋጋዎች ናሙናዎች ናቸው፤ እውነተኛ አቅርቦቶች አይደሉም።",
  },
  compareCar: { en: "Compare car insurance", am: "የመኪና መድን ያወዳድሩ" },
  compareHealth: { en: "Compare health insurance", am: "የጤና መድን ያወዳድሩ" },
  businessCta: { en: "One request for all your company's insurance", am: "ለድርጅትዎ መድን ሁሉ አንድ ጥያቄ" },
  yearlyPremium: { en: "Yearly premium (estimate)", am: "ዓመታዊ ዓረቦን (ግምት)" },
  notCovered: { en: "Not covered", am: "አይሸፈንም" },
  covered: { en: "Covered", am: "ይሸፈናል" },
  yes: { en: "Yes", am: "አዎ" },
  no: { en: "No", am: "አይ" },
  exclusions: { en: "Not covered by this policy", am: "በዚህ ፖሊሲ የማይሸፈኑ" },
  cheapest: { en: "Cheapest", am: "ዝቅተኛ ዋጋ" },
  bestCover: { en: "Most cover", am: "ብዙ ሽፋን" },
  tradeoffs: { en: "What you give up with the cheapest option", am: "ዝቅተኛውን ዋጋ ሲመርጡ የሚያጡት" },
  askQuotes: { en: "Ask these insurers for an official quote", am: "ከእነዚህ ድርጅቶች ይፋዊ ዋጋ ይጠይቁ" },
  fullName: { en: "Full name", am: "ሙሉ ስም" },
  phone: { en: "Phone (telebirr / WhatsApp)", am: "ስልክ (ቴሌብር / ዋትስአፕ)" },
  city: { en: "City", am: "ከተማ" },
  consent: {
    en: "I agree that Gasha sends these details to the insurers I selected, only so they can quote me.",
    am: "ጋሻ ይህን መረጃ ለመረጥኳቸው መድን ድርጅቶች ዋጋ እንዲሰጡኝ ብቻ እንዲልክ እስማማለሁ።",
  },
  send: { en: "Send request", am: "ጥያቄ ላክ" },
  showPrices: { en: "Show prices", am: "ዋጋዎችን አሳይ" },
  estimateNote: {
    en: "Estimates come from each insurer's published rates. The insurer confirms the final price in its quote.",
    am: "ግምቶቹ ከእያንዳንዱ ድርጅት የታተመ ተመን የተሰሉ ናቸው። የመጨረሻውን ዋጋ ድርጅቱ በዋጋ መግለጫው ያረጋግጣል።",
  },
  ranking: {
    en: "Sorted by price. No insurer pays to be listed higher.",
    am: "በዋጋ የተደረደረ። ከፍ ብሎ ለመታየት የሚከፍል ድርጅት የለም።",
  },
  ref: { en: "Request number", am: "የጥያቄ ቁጥር" },
  find: { en: "Find", am: "ፈልግ" },
  status_sent: { en: "Sent, not opened yet", am: "ተልኳል፣ ገና አልተከፈተም" },
  status_viewed: { en: "Insurer is working on it", am: "ድርጅቱ እየሠራበት ነው" },
  status_quoted: { en: "Quote received", am: "ዋጋ ደርሷል" },
  status_declined: { en: "Insurer declined", am: "ድርጅቱ አልተቀበለም" },
  replyBy: { en: "Insurers have agreed to reply by", am: "ድርጅቶቹ እስከዚህ ጊዜ ለመመለስ ተስማምተዋል" },
  overdue: { en: "Overdue", am: "ጊዜው አልፏል" },
  choose: { en: "Choose this quote", am: "ይህን ዋጋ ምረጥ" },
  chosen: { en: "You chose this quote", am: "ይህን ዋጋ መርጠዋል" },
  validUntil: { en: "Valid until", am: "የሚያገለግለው እስከ" },
  excess: { en: "Excess", am: "ተቀናሽ" },
  terms: { en: "Conditions", am: "ሁኔታዎች" },
} satisfies Record<string, Text>;

export type Key = keyof typeof dict;

export function t(key: Key, lang: Lang) {
  return dict[key][lang];
}
