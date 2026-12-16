"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { BUSINESS_LINES, isRetailLine } from "@/lib/catalog";
import { PORTAL_COOKIE, portalToken } from "@/lib/portal-auth";
import { chooseQuote, createBusinessRequest, createRetailRequest, declineRequest, submitQuotes } from "@/lib/queries";

export async function setLang(form: FormData) {
  const lang = form.get("lang") === "en" ? "en" : "am";
  (await cookies()).set("lang", lang, { maxAge: 60 * 60 * 24 * 365, path: "/" });
  revalidatePath("/", "layout");
}

function str(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

export type FormState = { error: string } | null;

const errors = {
  consent: { en: "Tick the box to agree that we send your details to the insurers.", am: "መረጃዎ ለመድን ድርጅቶቹ እንዲላክ ለመስማማት ሳጥኑን ምልክት ያድርጉ።" },
  name: { en: "Enter your name.", am: "ስምዎን ያስገቡ።" },
  phone: {
    en: "Enter a mobile number like 0911 234 567. From abroad, start with your country code, like +1 202 555 0123.",
    am: "ስልክ ቁጥር ያስገቡ፣ ለምሳሌ 0911 234 567። ከውጭ አገር ከሆነ በአገር ኮድ ይጀምሩ፣ ለምሳሌ +1 202 555 0123።",
  },
  product: { en: "Tick at least one insurer in the table.", am: "በሰንጠረዡ ውስጥ ቢያንስ አንድ ድርጅት ይምረጡ።" },
  insurer: { en: "Tick at least one insurer to ask.", am: "ቢያንስ አንድ የሚጠየቅ ድርጅት ይምረጡ።" },
  line: { en: "Tick at least one type of insurance.", am: "ቢያንስ አንድ የመድን ዓይነት ይምረጡ።" },
  failed: { en: "We couldn't send your request. Please try again in a minute.", am: "ጥያቄዎን መላክ አልተቻለም። እባክዎ ከአንድ ደቂቃ በኋላ እንደገና ይሞክሩ።" },
};

async function fail(key: keyof typeof errors): Promise<FormState> {
  const lang = (await cookies()).get("lang")?.value === "en" ? "en" : "am";
  return { error: errors[key][lang] };
}

// Ethiopian mobiles in any common form (09…, 9…, 2519…, +2519…) become +2519…;
// numbers abroad are accepted when they start with + or 00 and a country code.
function phoneNumber(raw: string): string | null {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/[^\d]/g, "");
  const international = trimmed.startsWith("+") || digits.startsWith("00");
  const full = digits.replace(/^00/, "");
  if (international && !full.startsWith("251")) return /^[1-9]\d{7,14}$/.test(full) ? `+${full}` : null;
  const local = full.startsWith("251") ? full.slice(3) : full.replace(/^0/, "");
  return /^[79]\d{8}$/.test(local) ? `+251${local}` : null;
}

type ContactResult = { contact: { name: string; phone: string; city: string; email?: string; company?: string } } | { error: keyof typeof errors };

function contact(form: FormData): ContactResult {
  const name = str(form, "name");
  if (!name) return { error: "name" };
  const phone = phoneNumber(str(form, "phone"));
  if (!phone) return { error: "phone" };
  if (form.get("consent") !== "on") return { error: "consent" };
  return {
    contact: {
      name,
      phone,
      city: str(form, "city") || "Addis Ababa",
      email: str(form, "email") || undefined,
      company: str(form, "company") || undefined,
    },
  };
}

export async function requestRetailQuotes(_prev: FormState, form: FormData): Promise<FormState> {
  const line = str(form, "line");
  if (!isRetailLine(line)) return fail("failed");
  const products = form.getAll("product").map(String);
  if (products.length === 0) return fail("product");
  const c = contact(form);
  if ("error" in c) return fail(c.error);
  let ref: string;
  try {
    ref = await createRetailRequest(c.contact, line, JSON.parse(str(form, "details") || "{}"), products);
  } catch (e) {
    console.error("requestRetailQuotes failed", e);
    return fail("failed");
  }
  redirect(`/track/${ref}?new=1`);
}

export async function requestBusinessQuotes(_prev: FormState, form: FormData): Promise<FormState> {
  const items = BUSINESS_LINES.filter((l) => form.get(`line:${l.key}`) === "on").map((l) => {
    const details: Record<string, unknown> = {};
    for (const f of l.fields) {
      const v = str(form, `${l.key}:${f.key}`);
      if (!v) continue;
      if (f.type === "text") details[f.key] = v;
      else {
        const n = Number(v.replace(/,/g, ""));
        details[f.key] = Number.isFinite(n) ? n : v;
      }
    }
    if (l.csv) {
      const rows = str(form, `${l.key}:csv`)
        .split(/\r?\n/)
        // Pasted from Excel the cells are tab-separated; typed by hand, comma-separated.
        .map((r) => r.split(r.includes("\t") ? "\t" : ",").map((c) => c.trim()))
        .filter((r) => r.some(Boolean));
      if (rows.length) details.rows = rows;
    }
    const notes = str(form, `${l.key}:notes`);
    if (notes) details.notes = notes;
    return { line: l.key, details };
  });
  if (items.length === 0) return fail("line");
  const insurers = form.getAll("insurer").map(String);
  if (insurers.length === 0) return fail("insurer");
  const c = contact(form);
  if ("error" in c) return fail(c.error);
  let ref: string;
  try {
    ref = await createBusinessRequest(c.contact, items, insurers);
  } catch (e) {
    console.error("requestBusinessQuotes failed", e);
    return fail("failed");
  }
  redirect(`/track/${ref}?new=1`);
}

export async function chooseQuoteAction(form: FormData) {
  const ref = str(form, "ref");
  await chooseQuote(ref, Number(form.get("quote")));
  revalidatePath(`/track/${ref}`);
}

export async function findRequest(form: FormData) {
  const ref = str(form, "ref").toUpperCase();
  redirect(`/track/${encodeURIComponent(ref)}`);
}

export async function submitQuoteAction(form: FormData) {
  const insurer = str(form, "insurer");
  const ref = str(form, "ref");
  const itemIds = form.getAll("item").map(Number);
  const quotes = itemIds.map((itemId) => ({
    itemId,
    premium: Number(str(form, `premium:${itemId}`).replace(/,/g, "")),
    excess: str(form, `excess:${itemId}`),
    terms: str(form, `terms:${itemId}`),
  }));
  await submitQuotes(insurer, ref, quotes, Number(form.get("valid_days")) || 30);
  revalidatePath(`/insurer/${insurer}`);
  redirect(`/insurer/${insurer}/${ref}?sent=1`);
}

export async function portalSignIn(form: FormData) {
  const next = str(form, "next");
  const safeNext = next.startsWith("/insurer") ? next : "/insurer";
  const password = process.env.PORTAL_PASSWORD;
  if (password && str(form, "password") !== password) {
    redirect(`/portal-login?error=1&next=${encodeURIComponent(safeNext)}`);
  }
  if (password) {
    (await cookies()).set(PORTAL_COOKIE, await portalToken(password), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  redirect(safeNext);
}

export async function declineAction(form: FormData) {
  const insurer = str(form, "insurer");
  await declineRequest(insurer, str(form, "ref"), str(form, "reason"));
  redirect(`/insurer/${insurer}`);
}
