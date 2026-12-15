import type { Lang } from "./catalog";

export function birr(n: number, lang: Lang) {
  const s = Math.round(n).toLocaleString("en-US");
  return lang === "am" ? `${s} ብር` : `ETB ${s}`;
}

export function dateTime(ms: number, lang: Lang) {
  return new Date(ms).toLocaleString(lang === "am" ? "am-ET" : "en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Addis_Ababa",
  });
}

export function hours(h: number, lang: Lang) {
  if (h < 48) return lang === "am" ? `${Math.round(h)} ሰዓት` : `${Math.round(h)} h`;
  const d = Math.round(h / 24);
  return lang === "am" ? `${d} ቀን` : `${d} days`;
}
