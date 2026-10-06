/**
 * ─────────────────────────────────────────────────────────────
 *  DATA LAYER — the database behind the Studio Admin.
 *
 *  Products and site settings live in Vercel Postgres; product
 *  photos live in Vercel Blob. Everything degrades gracefully:
 *  if the database is not connected (or errors out) the site
 *  falls back to the built-in data in site.ts / products.ts,
 *  so the storefront can never go dark because of the DB.
 * ─────────────────────────────────────────────────────────────
 */
import { cache } from "react";
import postgres from "postgres";
import { site } from "@/lib/site";
import { products as seedProducts, type Product } from "@/lib/products";

/* ── Connection ───────────────────────────────────────────── */

let client: postgres.Sql | null = null;
let schemaReady: Promise<boolean> | null = null;

export function dbEnabled(): boolean {
  return Boolean(process.env.POSTGRES_URL);
}

function getClient(): postgres.Sql | null {
  if (!dbEnabled()) return null;
  if (!client) {
    client = postgres(process.env.POSTGRES_URL as string, {
      max: 1,
      prepare: false, // pgbouncer / Neon pooler friendly
      idle_timeout: 20,
    });
  }
  return client;
}

/* ── Schema ───────────────────────────────────────────────── */

async function ensureSchema(): Promise<boolean> {
  const sql = getClient();
  if (!sql) return false;
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql`create table if not exists products (
        slug        text primary key,
        name        text not null,
        category    text not null check (category in ('keychains','plushies')),
        price       numeric(10,2) not null,
        blurb       text not null default '',
        description text not null default '',
        details     text[] not null default '{}',
        lead_time   text not null default '',
        image       text not null,
        image_alt   text not null default '',
        status      text not null check (status in ('available','made-to-order','sold')),
        sort_order  int not null default 0,
        updated_at  timestamptz not null default now()
      )`;
      await sql`create table if not exists site_settings (
        key   text primary key,
        value text not null
      )`;
      return true;
    })().catch((err) => {
      schemaReady = null; // allow a retry on the next request
      throw err;
    });
  }
  return schemaReady;
}

/* ── Row mapping ──────────────────────────────────────────── */

type Row = {
  slug: string;
  name: string;
  category: string;
  price: number;
  blurb: string;
  description: string;
  details: string[];
  lead_time: string;
  image: string;
  image_alt: string;
  status: string;
  sort_order: number;
};

function rowToProduct(r: Row): Product & { sortOrder: number } {
  return {
    slug: r.slug,
    name: r.name,
    category: r.category as Product["category"],
    price: Number(r.price),
    blurb: r.blurb,
    description: r.description,
    details: r.details ?? [],
    leadTime: r.lead_time,
    image: r.image,
    imageAlt: r.image_alt,
    status: r.status as Product["status"],
    sortOrder: r.sort_order,
  };
}

export type ProductWithOrder = Product & { sortOrder: number };

/* ── Products ─────────────────────────────────────────────── */

export type ProductsResult = {
  products: ProductWithOrder[];
  source: "database" | "built-in";
  error?: string;
};

/** Reads products; auto-seeds the database from code on first run. */
export const getProducts = cache(async (): Promise<ProductsResult> => {
  if (!dbEnabled()) {
    return { products: seedWithOrder(), source: "built-in" };
  }
  try {
    await ensureSchema();
    const sql = getClient()!;
    let rows = await sql<Row[]>`select * from products order by sort_order asc, slug asc`;
    if (rows.length === 0 && !(await getSetting("seeded"))) {
      await seedFromCode();
      rows = await sql<Row[]>`select * from products order by sort_order asc, slug asc`;
    }
    return { products: rows.map(rowToProduct), source: "database" };
  } catch (err) {
    console.warn("[db] products unavailable, using built-in data:", err);
    return {
      products: seedWithOrder(),
      source: "built-in",
      error: err instanceof Error ? err.message : String(err),
    };
  }
});

function seedWithOrder(): ProductWithOrder[] {
  return seedProducts.map((p, i) => ({ ...p, sortOrder: (i + 1) * 10 }));
}

export async function getProduct(slug: string): Promise<ProductWithOrder | undefined> {
  const { products } = await getProducts();
  return products.find((p) => p.slug === slug);
}

/** Copies the current built-in catalog into the database (upsert). */
export async function seedFromCode(): Promise<number> {
  const sql = getClient();
  if (!sql) throw new Error("Database not connected");
  await ensureSchema();
  const seeds = seedWithOrder();
  for (const p of seeds) {
    await sql`
      insert into products (slug, name, category, price, blurb, description, details, lead_time, image, image_alt, status, sort_order)
      values (${p.slug}, ${p.name}, ${p.category}, ${p.price}, ${p.blurb}, ${p.description},
              ${p.details}, ${p.leadTime}, ${p.image}, ${p.imageAlt}, ${p.status}, ${p.sortOrder})
      on conflict (slug) do update set
        name = excluded.name, category = excluded.category, price = excluded.price,
        blurb = excluded.blurb, description = excluded.description, details = excluded.details,
        lead_time = excluded.lead_time, image = excluded.image, image_alt = excluded.image_alt,
        status = excluded.status, sort_order = excluded.sort_order, updated_at = now()`;
  }
  await setSetting("seeded", "1");
  return seeds.length;
}

export type ProductInput = Omit<Product, never> & { sortOrder?: number };

export async function saveProduct(p: ProductInput & { originalSlug?: string }): Promise<void> {
  const sql = getClient();
  if (!sql) throw new Error("Database not connected");
  await ensureSchema();
  const original = p.originalSlug ?? p.slug;
  if (original !== p.slug) {
    await sql`delete from products where slug = ${original}`;
  }
  await sql`
    insert into products (slug, name, category, price, blurb, description, details, lead_time, image, image_alt, status, sort_order)
    values (${p.slug}, ${p.name}, ${p.category}, ${p.price}, ${p.blurb}, ${p.description},
            ${p.details}, ${p.leadTime}, ${p.image}, ${p.imageAlt}, ${p.status}, ${p.sortOrder ?? 0})
    on conflict (slug) do update set
      name = excluded.name, category = excluded.category, price = excluded.price,
      blurb = excluded.blurb, description = excluded.description, details = excluded.details,
      lead_time = excluded.lead_time, image = excluded.image, image_alt = excluded.image_alt,
      status = excluded.status, sort_order = excluded.sort_order, updated_at = now()`;
}

export async function deleteProduct(slug: string): Promise<void> {
  const sql = getClient();
  if (!sql) throw new Error("Database not connected");
  await ensureSchema();
  await sql`delete from products where slug = ${slug}`;
}

/* ── Site settings ────────────────────────────────────────── */

export type SiteSettings = {
  name: string;
  tagline: string;
  description: string;
  city: string;
  deliveryNote: string;
  addressNote: string;
  instagramHandle: string;
  whatsappNumber: string;
  tiktokHandle: string;
  email: string;
};

export const settingFields: (keyof SiteSettings)[] = [
  "name",
  "tagline",
  "description",
  "city",
  "deliveryNote",
  "addressNote",
  "instagramHandle",
  "whatsappNumber",
  "tiktokHandle",
  "email",
];

async function getSetting(key: string): Promise<string | null> {
  const sql = getClient();
  if (!sql) return null;
  const rows = await sql<{ value: string }[]>`select value from site_settings where key = ${key}`;
  return rows[0]?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const sql = getClient();
  if (!sql) throw new Error("Database not connected");
  await ensureSchema();
  await sql`
    insert into site_settings (key, value) values (${key}, ${value})
    on conflict (key) do update set value = excluded.value`;
}

export const getSettings = cache(async (): Promise<Partial<SiteSettings>> => {
  if (!dbEnabled()) return {};
  try {
    await ensureSchema();
    const sql = getClient()!;
    const rows = await sql<{ key: string; value: string }[]>`select key, value from site_settings`;
    const out: Partial<SiteSettings> = {};
    for (const { key, value } of rows) {
      if ((settingFields as string[]).includes(key)) {
        out[key as keyof SiteSettings] = value;
      }
    }
    return out;
  } catch (err) {
    console.warn("[db] settings unavailable, using built-in values:", err);
    return {};
  }
});

export async function saveSettings(values: Partial<SiteSettings>): Promise<void> {
  for (const key of settingFields) {
    if (typeof values[key] === "string") {
      await setSetting(key, values[key] as string);
    }
  }
}

/** Static defaults from site.ts, for prefilling the admin form. */
export const defaultSettings: SiteSettings = {
  name: site.name,
  tagline: site.tagline,
  description: site.description,
  city: site.city,
  deliveryNote: site.deliveryNote,
  addressNote: site.addressNote,
  instagramHandle: site.instagramHandle,
  whatsappNumber: site.whatsappNumber,
  tiktokHandle: site.tiktokHandle,
  email: site.email,
};
