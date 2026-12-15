import "server-only";
import { Pool, types, type PoolClient } from "pg";
import { seed } from "./seed";

// Timestamps are stored as epoch milliseconds in bigint columns; read them back as numbers.
types.setTypeParser(types.builtins.INT8, Number);

declare global {
  var __gashaPool: Pool | undefined;
  var __gashaReady: Promise<void> | undefined;
}

const SCHEMA = `
create table if not exists insurers (
  id text primary key,
  name text not null,
  name_am text not null,
  is_sample boolean not null default false
);
create table if not exists products (
  id text primary key,
  insurer_id text not null references insurers(id),
  line text not null,
  name text not null,
  name_am text not null,
  features jsonb not null,
  exclusions jsonb not null,
  pricing jsonb not null
);
create table if not exists requests (
  id serial primary key,
  ref text not null unique,
  kind text not null check (kind in ('retail', 'business')),
  customer_name text not null,
  phone text not null,
  email text,
  company text,
  city text,
  created_at bigint not null,
  deadline_at bigint not null,
  chosen_quote_id integer,
  is_sample boolean not null default false
);
create table if not exists request_items (
  id serial primary key,
  request_id integer not null references requests(id),
  line text not null,
  details jsonb not null
);
create table if not exists request_insurers (
  request_id integer not null references requests(id),
  insurer_id text not null references insurers(id),
  product_id text references products(id),
  status text not null default 'sent' check (status in ('sent', 'viewed', 'quoted', 'declined')),
  viewed_at bigint,
  responded_at bigint,
  decline_reason text,
  primary key (request_id, insurer_id)
);
create table if not exists quotes (
  id serial primary key,
  request_id integer not null references requests(id),
  item_id integer not null references request_items(id),
  insurer_id text not null references insurers(id),
  premium integer not null,
  excess text,
  terms text,
  valid_until bigint not null,
  created_at bigint not null
);
create index if not exists idx_ri_insurer on request_insurers(insurer_id);
create index if not exists idx_quotes_request on quotes(request_id);
`;

function pool() {
  if (!global.__gashaPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not set. Run `vercel env pull` to get it.");
    global.__gashaPool = new Pool({ connectionString, max: 5 });
  }
  return global.__gashaPool;
}

// Creates the tables and loads sample data the first time the app talks to an empty database.
function ready() {
  global.__gashaReady ??= tx(async (c) => {
    await c.query("select pg_advisory_xact_lock(4242)");
    await c.query(SCHEMA);
    const { rowCount } = await c.query("select 1 from insurers limit 1");
    if (!rowCount) await seed(c);
  }).catch((e) => {
    global.__gashaReady = undefined;
    throw e;
  });
  return global.__gashaReady;
}

export async function sql<T>(text: string, params: unknown[] = []): Promise<T[]> {
  await ready();
  return (await pool().query(text, params)).rows as T[];
}

export async function transaction<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  await ready();
  return tx(fn);
}

async function tx<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await pool().connect();
  try {
    await c.query("begin");
    const result = await fn(c);
    await c.query("commit");
    return result;
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
}
