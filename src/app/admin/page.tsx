import type { Metadata } from "next";
import { isAuthed } from "@/lib/auth";
import {
  dbEnabled,
  defaultSettings,
  getProducts,
  getSettings,
  type ProductWithOrder,
} from "@/lib/db";
import { formatPrice, statusLabels } from "@/lib/products";
import { LoginForm, ProductForm, SeedForm, SettingsForm, DeleteProductForm } from "@/components/admin/AdminForms";
import { logoutAction } from "./actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio Admin",
  robots: { index: false, follow: false },
};

function ProductRow({ product, defaultOpen = false }: { product: ProductWithOrder; defaultOpen?: boolean }) {
  return (
    <details
      open={defaultOpen}
      className="group rounded-lg border border-line bg-panel open:border-accent/40"
    >
      <summary className="flex cursor-pointer items-center gap-4 p-4 [&::-webkit-details-marker]:hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image}
          alt=""
          className="h-12 w-12 shrink-0 rounded-md border border-line object-cover"
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-serif text-lg font-semibold text-mist">
            {product.name}
          </span>
          <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-fog">
            {product.category} · {statusLabels[product.status]} · position {product.sortOrder}
          </span>
        </span>
        <span className="shrink-0 font-mono text-sm text-accent">{formatPrice(product)}</span>
        <span aria-hidden className="shrink-0 font-mono text-fog transition group-open:rotate-45">
          ✦
        </span>
      </summary>
      <div className="px-4 pb-4">
        <ProductForm product={product} />
        <DeleteProductForm slug={product.slug} name={product.name} />
      </div>
    </details>
  );
}

export default async function AdminPage() {
  if (!(await isAuthed())) {
    return (
      <div className="mx-auto grid min-h-[70vh] max-w-6xl place-items-center px-4 sm:px-6">
        <LoginForm />
      </div>
    );
  }

  const [{ products, source, error }, settings] = await Promise.all([getProducts(), getSettings()]);
  const live = source === "database";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-fog">Velvet Stitch</p>
          <h1 className="mt-1 font-serif text-4xl font-semibold text-mist">Studio Admin</h1>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="h-9 rounded-md border border-line px-4 font-mono text-[10px] uppercase tracking-[0.18em] text-fog transition hover:border-mist hover:text-mist"
          >
            Log out
          </button>
        </form>
      </div>

      {/* Connection status */}
      <div
        className={`mt-6 rounded-lg border p-4 text-sm ${
          live ? "border-line bg-panel text-fog" : "border-accent/40 bg-panel text-mist"
        }`}
      >
        {live ? (
          <p>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">● Live</span>{" "}
            Database connected — everything you save appears on the site immediately.
          </p>
        ) : (
          <div className="space-y-2">
            <p>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">● Not connected</span>{" "}
              The site is running on its built-in copy, so saving here won&apos;t stick yet.
            </p>
            <p className="text-xs text-fog">
              Follow the &ldquo;She can edit it herself&rdquo; setup in the README: create the Postgres database
              and Blob store in the Vercel dashboard, add <code className="font-mono">ADMIN_PASSWORD</code>, redeploy —
              then come back here.
            </p>
            {error && <p className="text-xs text-fog/70">Database said: {error}</p>}
          </div>
        )}
      </div>

      {/* Brand & contact */}
      <section className="mt-10">
        <SettingsForm defaults={{ ...defaultSettings, ...settings }} />
      </section>

      {/* Pieces */}
      <section className="mt-10">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-serif text-2xl font-semibold text-mist">Pieces</h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog">
            {products.length} on the site
          </span>
        </div>

        {!live && dbEnabled() && products.length > 0 && (
          <div className="mt-4 rounded-lg border border-accent/40 bg-panel p-4">
            <p className="text-sm text-mist">
              First time here? Copy the current catalog into the database so it becomes editable.
            </p>
            <div className="mt-3">
              <SeedForm />
            </div>
          </div>
        )}

        <div className="mt-5 space-y-3">
          {products.map((p) => (
            <ProductRow key={p.slug} product={p} />
          ))}
        </div>

        <details className="group mt-5 rounded-lg border border-dashed border-line bg-panel/50">
          <summary className="flex cursor-pointer items-center justify-between p-4 [&::-webkit-details-marker]:hidden">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-fog group-hover:text-mist">
              ＋ Add a new piece
            </span>
            <span aria-hidden className="font-mono text-fog transition group-open:rotate-45">
              ✦
            </span>
          </summary>
          <div className="px-4 pb-4">
            <ProductForm />
          </div>
        </details>
      </section>

      <p className="mt-12 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-fog/60">
        Made with love in Jeddah · velvet stitch studio admin
      </p>
    </div>
  );
}
