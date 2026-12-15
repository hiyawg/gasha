import "server-only";
import crypto from "node:crypto";
import { sql, transaction } from "./db";
import type { RetailLine, Text } from "./catalog";
import { priceHealth, priceMotor, type HealthInput, type HealthPricing, type MotorInput, type MotorPricing } from "./pricing";

const H = 3600_000;
export const RETAIL_REPLY_HOURS = 48;
export const BUSINESS_REPLY_HOURS = 5 * 24;

export type Insurer = { id: string; name: string; name_am: string; is_sample: boolean };

export type Product = {
  id: string;
  insurer_id: string;
  insurer_name: string;
  insurer_name_am: string;
  line: RetailLine;
  name: string;
  name_am: string;
  features: Record<string, number | boolean>;
  exclusions: Text[];
  pricing: MotorPricing | HealthPricing;
};

export function listInsurers() {
  return sql<Insurer>("select * from insurers order by name");
}

export function productsForLine(line: RetailLine) {
  return sql<Product>(
    `select p.*, i.name as insurer_name, i.name_am as insurer_name_am
     from products p join insurers i on i.id = p.insurer_id where p.line = $1`,
    [line],
  );
}

export function priceProduct(p: Product, input: MotorInput | HealthInput) {
  return p.line === "motor"
    ? priceMotor(p.pricing as MotorPricing, input as MotorInput)
    : priceHealth(p.pricing as HealthPricing, input as HealthInput);
}

function newRef() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(7);
  return "G-" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

type Contact = { name: string; phone: string; city: string; email?: string; company?: string };

export async function createRetailRequest(contact: Contact, line: RetailLine, details: object, productIds: string[]) {
  const products = (await productsForLine(line)).filter((p) => productIds.includes(p.id));
  if (products.length === 0) throw new Error("Choose at least one insurer.");
  const ref = newRef();
  const now = Date.now();
  await transaction(async (c) => {
    const [{ id }] = (
      await c.query(
        "insert into requests (ref, kind, customer_name, phone, city, created_at, deadline_at) values ($1, 'retail', $2, $3, $4, $5, $6) returning id",
        [ref, contact.name, contact.phone, contact.city, now, now + RETAIL_REPLY_HOURS * H],
      )
    ).rows;
    await c.query("insert into request_items (request_id, line, details) values ($1, $2, $3)", [id, line, JSON.stringify(details)]);
    for (const p of products) {
      await c.query("insert into request_insurers (request_id, insurer_id, product_id) values ($1, $2, $3)", [id, p.insurer_id, p.id]);
    }
  });
  return ref;
}

export async function createBusinessRequest(contact: Contact, items: { line: string; details: object }[], insurerIds: string[]) {
  const known = new Set((await listInsurers()).map((i) => i.id));
  const chosen = insurerIds.filter((id) => known.has(id));
  if (items.length === 0) throw new Error("Choose at least one type of insurance.");
  if (chosen.length === 0) throw new Error("Choose at least one insurer.");
  const ref = newRef();
  const now = Date.now();
  await transaction(async (c) => {
    const [{ id }] = (
      await c.query(
        "insert into requests (ref, kind, customer_name, phone, email, company, city, created_at, deadline_at) values ($1, 'business', $2, $3, $4, $5, $6, $7, $8) returning id",
        [ref, contact.name, contact.phone, contact.email ?? null, contact.company ?? null, contact.city, now, now + BUSINESS_REPLY_HOURS * H],
      )
    ).rows;
    for (const i of items) {
      await c.query("insert into request_items (request_id, line, details) values ($1, $2, $3)", [id, i.line, JSON.stringify(i.details)]);
    }
    for (const ins of chosen) {
      await c.query("insert into request_insurers (request_id, insurer_id) values ($1, $2)", [id, ins]);
    }
  });
  return ref;
}

export type RequestRow = {
  id: number;
  ref: string;
  kind: "retail" | "business";
  customer_name: string;
  phone: string;
  email: string | null;
  company: string | null;
  city: string | null;
  created_at: number;
  deadline_at: number;
  chosen_quote_id: number | null;
  is_sample: boolean;
};
export type Item = { id: number; line: string; details: Record<string, unknown> };
export type Participant = Insurer & {
  status: "sent" | "viewed" | "quoted" | "declined";
  product_id: string | null;
  viewed_at: number | null;
  responded_at: number | null;
  decline_reason: string | null;
};
export type Quote = {
  id: number;
  item_id: number;
  insurer_id: string;
  premium: number;
  excess: string | null;
  terms: string | null;
  valid_until: number;
  created_at: number;
};

export async function getRequest(ref: string) {
  const [request] = await sql<RequestRow>("select * from requests where ref = $1", [ref.trim().toUpperCase()]);
  if (!request) return null;
  const [items, participants, quotes] = await Promise.all([
    sql<Item>("select * from request_items where request_id = $1 order by id", [request.id]),
    sql<Participant>(
      `select i.*, ri.status, ri.product_id, ri.viewed_at, ri.responded_at, ri.decline_reason
       from request_insurers ri join insurers i on i.id = ri.insurer_id where ri.request_id = $1 order by i.name`,
      [request.id],
    ),
    sql<Quote>("select * from quotes where request_id = $1 order by premium", [request.id]),
  ]);
  return { request, items, participants, quotes };
}

export async function chooseQuote(ref: string, quoteId: number) {
  const found = await getRequest(ref);
  if (!found || !found.quotes.some((q) => q.id === quoteId)) throw new Error("Quote not found.");
  await sql("update requests set chosen_quote_id = $1 where id = $2", [quoteId, found.request.id]);
}

export function insurerInbox(insurerId: string) {
  return sql<{
    ref: string;
    kind: string;
    customer_name: string;
    company: string | null;
    created_at: number;
    deadline_at: number;
    is_sample: boolean;
    status: Participant["status"];
    lines: string;
  }>(
    `select r.ref, r.kind, r.customer_name, r.company, r.created_at, r.deadline_at, r.is_sample, ri.status,
            (select string_agg(line, ',') from request_items where request_id = r.id) as lines
     from request_insurers ri join requests r on r.id = ri.request_id
     where ri.insurer_id = $1
     order by case ri.status when 'sent' then 0 when 'viewed' then 1 else 2 end, r.deadline_at`,
    [insurerId],
  );
}

export async function markViewed(insurerId: string, requestId: number) {
  await sql("update request_insurers set status = 'viewed', viewed_at = $1 where request_id = $2 and insurer_id = $3 and status = 'sent'", [
    Date.now(),
    requestId,
    insurerId,
  ]);
}

export async function submitQuotes(
  insurerId: string,
  ref: string,
  quotes: { itemId: number; premium: number; excess: string; terms: string }[],
  validDays: number,
) {
  const found = await getRequest(ref);
  if (!found || !found.participants.some((p) => p.id === insurerId)) throw new Error("Request not found.");
  const now = Date.now();
  const itemIds = new Set(found.items.map((i) => i.id));
  await transaction(async (c) => {
    for (const q of quotes) {
      if (!itemIds.has(q.itemId) || !(q.premium > 0)) continue;
      await c.query("delete from quotes where request_id = $1 and item_id = $2 and insurer_id = $3", [found.request.id, q.itemId, insurerId]);
      await c.query(
        "insert into quotes (request_id, item_id, insurer_id, premium, excess, terms, valid_until, created_at) values ($1, $2, $3, $4, $5, $6, $7, $8)",
        [found.request.id, q.itemId, insurerId, Math.round(q.premium), q.excess || null, q.terms || null, now + validDays * 24 * H, now],
      );
    }
    await c.query(
      "update request_insurers set status = 'quoted', responded_at = coalesce(responded_at, $1), viewed_at = coalesce(viewed_at, $1) where request_id = $2 and insurer_id = $3",
      [now, found.request.id, insurerId],
    );
  });
}

export async function declineRequest(insurerId: string, ref: string, reason: string) {
  const found = await getRequest(ref);
  if (!found) throw new Error("Request not found.");
  await sql("update request_insurers set status = 'declined', decline_reason = $1, responded_at = $2 where request_id = $3 and insurer_id = $4", [
    reason || null,
    Date.now(),
    found.request.id,
    insurerId,
  ]);
}

export type InsurerStats = Insurer & { received: number; answered: number; quoted: number; medianHours: number | null; onTime: number };

// Response behaviour measured from requests on the platform.
export async function insurerStats(): Promise<InsurerStats[]> {
  const [rows, insurers] = await Promise.all([
    sql<{ insurer_id: string; status: string; responded_at: number | null; created_at: number; deadline_at: number }>(
      `select ri.insurer_id, ri.status, ri.responded_at, r.created_at, r.deadline_at
       from request_insurers ri join requests r on r.id = ri.request_id
       where r.deadline_at < $1 or ri.responded_at is not null`,
      [Date.now()],
    ),
    listInsurers(),
  ]);
  return insurers.map((ins) => {
    const mine = rows.filter((r) => r.insurer_id === ins.id);
    const answered = mine.filter((r) => r.responded_at != null);
    const times = answered.map((r) => (r.responded_at! - r.created_at) / H).sort((a, b) => a - b);
    const medianHours = times.length ? times[Math.floor((times.length - 1) / 2)] : null;
    return {
      ...ins,
      received: mine.length,
      answered: answered.length,
      quoted: mine.filter((r) => r.status === "quoted").length,
      onTime: answered.filter((r) => r.responded_at! <= r.deadline_at).length,
      medianHours,
    };
  });
}
