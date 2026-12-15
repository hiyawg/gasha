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

// Accepts 09…, 07…, 2519…, +2519… and returns +251XXXXXXXXX.
function ethiopianPhone(raw: string) {
  const digits = raw.replace(/[^\d]/g, "");
  const local = digits.startsWith("251") ? digits.slice(3) : digits.replace(/^0/, "");
  if (!/^[79]\d{8}$/.test(local)) throw new Error("Enter an Ethiopian mobile number, for example 0911 234 567.");
  return `+251${local}`;
}

function contact(form: FormData) {
  if (form.get("consent") !== "on") throw new Error("Consent is required to send your details to insurers.");
  const name = str(form, "name");
  if (!name) throw new Error("Enter your name.");
  return {
    name,
    phone: ethiopianPhone(str(form, "phone")),
    city: str(form, "city") || "Addis Ababa",
    email: str(form, "email") || undefined,
    company: str(form, "company") || undefined,
  };
}

export async function requestRetailQuotes(form: FormData) {
  const line = str(form, "line");
  if (!isRetailLine(line)) throw new Error("Unknown insurance type.");
  const details = JSON.parse(str(form, "details") || "{}");
  const ref = await createRetailRequest(contact(form), line, details, form.getAll("product").map(String));
  redirect(`/track/${ref}?new=1`);
}

export async function requestBusinessQuotes(form: FormData) {
  const items = BUSINESS_LINES.filter((l) => form.get(`line:${l.key}`) === "on").map((l) => {
    const details: Record<string, unknown> = {};
    for (const f of l.fields) {
      const v = str(form, `${l.key}:${f.key}`);
      if (v) details[f.key] = f.type === "text" ? v : Number(v.replace(/,/g, ""));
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
  const ref = await createBusinessRequest(contact(form), items, form.getAll("insurer").map(String));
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
