"use client";

import { useActionState } from "react";
import {
  deleteProductAction,
  loginAction,
  saveProductAction,
  saveSettingsAction,
  seedAction,
  type ActionState,
} from "@/app/admin/actions";
import type { SiteSettings } from "@/lib/db";
import type { ProductWithOrder } from "@/lib/db";

/* ── shared bits ──────────────────────────────────────────── */

const inputCls =
  "mt-1 w-full rounded-md border border-line bg-ink px-3 py-2 text-sm text-mist outline-none transition placeholder:text-fog/40 focus:border-accent";
const labelCls = "block font-mono text-[10px] uppercase tracking-[0.2em] text-fog";

function Feedback({ state }: { state: ActionState }) {
  if (!state) return null;
  return (
    <p className={`text-xs ${state.ok ? "text-fog" : "text-mist"}`}>
      {state.ok ? "✦ " : "× "}
      {state.message}
    </p>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] leading-snug text-fog/70">{hint}</span>}
    </label>
  );
}

/* ── Login ────────────────────────────────────────────────── */

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="w-full max-w-sm rounded-lg border border-line bg-panel p-8">
      <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-fog">Velvet Stitch</p>
      <h1 className="mt-1 font-serif text-3xl font-semibold text-mist">Studio Admin</h1>
      <p className="mt-2 text-sm text-fog">Enter the studio password to manage the site.</p>
      <div className="mt-6">
        <Field label="Password">
          <input
            type="password"
            name="password"
            required
            autoFocus
            className={inputCls}
            placeholder="••••••••••"
          />
        </Field>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="mt-6 h-11 w-full rounded-md bg-accent font-mono text-[12px] font-medium uppercase tracking-[0.18em] text-ink transition hover:bg-mist disabled:opacity-50"
      >
        {pending ? "Checking…" : "Unlock studio"}
      </button>
      <div className="mt-3">
        <Feedback state={state} />
      </div>
    </form>
  );
}

/* ── Site settings ────────────────────────────────────────── */

export function SettingsForm({ defaults }: { defaults: SiteSettings }) {
  const [state, action, pending] = useActionState(saveSettingsAction, null);
  return (
    <form action={action} className="rounded-lg border border-line bg-panel p-6 sm:p-8">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-serif text-2xl font-semibold text-mist">Brand & contact</h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog">
          shown everywhere on the site
        </span>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field label="Brand name">
          <input name="name" defaultValue={defaults.name} className={inputCls} />
        </Field>
        <Field label="City / region">
          <input name="city" defaultValue={defaults.city} className={inputCls} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Tagline" hint="The one-liner from the Instagram bio.">
            <input name="tagline" defaultValue={defaults.tagline} className={inputCls} />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Description" hint="Used for Google results and link previews.">
            <textarea name="description" defaultValue={defaults.description} rows={2} className={inputCls} />
          </Field>
        </div>
        <Field label="Delivery note">
          <input name="deliveryNote" defaultValue={defaults.deliveryNote} className={inputCls} />
        </Field>
        <Field label="Pickup note" hint="Remind customers it's a home studio.">
          <input name="addressNote" defaultValue={defaults.addressNote} className={inputCls} />
        </Field>
        <Field label="Instagram handle" hint="Without the @ — powers every order button.">
          <input name="instagramHandle" defaultValue={defaults.instagramHandle} className={inputCls} />
        </Field>
        <Field
          label="WhatsApp number"
          hint="International format, digits only (e.g. 9665XXXXXXXX). Empty hides WhatsApp buttons."
        >
          <input name="whatsappNumber" defaultValue={defaults.whatsappNumber} className={inputCls} />
        </Field>
        <Field label="TikTok handle" hint="Without the @">
          <input name="tiktokHandle" defaultValue={defaults.tiktokHandle} className={inputCls} />
        </Field>
        <Field label="Email">
          <input name="email" defaultValue={defaults.email} className={inputCls} />
        </Field>
      </div>

      <div className="mt-6 flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="h-10 rounded-md bg-accent px-6 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-ink transition hover:bg-mist disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save details"}
        </button>
        <Feedback state={state} />
      </div>
    </form>
  );
}

/* ── Product editor ───────────────────────────────────────── */

export function ProductForm({ product }: { product?: ProductWithOrder }) {
  const [state, action, pending] = useActionState(saveProductAction, null);
  const p = product;

  return (
    <form action={action} className="mt-5 border-t border-line/60 pt-5">
      {p && <input type="hidden" name="originalSlug" value={p.slug} />}
      <input type="hidden" name="currentImage" value={p?.image ?? ""} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name">
          <input name="name" defaultValue={p?.name ?? ""} required className={inputCls} placeholder="Bunny Buddy Keychain" />
        </Field>
        <Field
          label="Link name"
          hint={p ? "Changing this moves the page — share the new link afterwards." : "Used in the URL: /shop/…"}
        >
          <input
            name="slug"
            defaultValue={p?.slug ?? ""}
            required
            className={inputCls}
            placeholder="bunny-buddy-keychain"
          />
        </Field>
        <Field label="Category">
          <select name="category" defaultValue={p?.category ?? "keychains"} className={inputCls}>
            <option value="keychains">Keychains</option>
            <option value="plushies">Plushies</option>
          </select>
        </Field>
        <Field label="Price (SAR)">
          <input
            name="price"
            type="number"
            min="0"
            step="1"
            defaultValue={p?.price ?? 20}
            required
            className={inputCls}
          />
        </Field>
        <Field label="Status">
          <select name="status" defaultValue={p?.status ?? "made-to-order"} className={inputCls}>
            <option value="available">Ready to ship</option>
            <option value="made-to-order">Made to order</option>
            <option value="sold">Sold</option>
          </select>
        </Field>
        <Field label="Position" hint="Lower numbers appear first.">
          <input name="sortOrder" type="number" step="1" defaultValue={p?.sortOrder ?? 50} className={inputCls} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Short line" hint="One playful sentence, shown under the name.">
            <input name="blurb" defaultValue={p?.blurb ?? ""} className={inputCls} />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Bullet details" hint="One per line — size, yarn, clasp, safety notes.">
            <textarea name="details" defaultValue={p?.details.join("\n") ?? ""} rows={4} className={inputCls} />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="The story" hint="Longer description on the piece's own page.">
            <textarea name="description" defaultValue={p?.description ?? ""} rows={3} className={inputCls} />
          </Field>
        </div>
        <Field label="Ready time">
          <input
            name="leadTime"
            defaultValue={p?.leadTime ?? ""}
            className={inputCls}
            placeholder="Made to order · ready in 1–2 weeks"
          />
        </Field>
        <Field label="Photo alt text" hint="Describe the photo for accessibility.">
          <input name="imageAlt" defaultValue={p?.imageAlt ?? ""} className={inputCls} />
        </Field>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Field label={p ? "Replace photo" : "Photo"}>
          <input
            type="file"
            name="photo"
            accept="image/*"
            className="mt-1 w-full cursor-pointer rounded-md border border-line bg-ink px-3 py-2 text-sm text-fog file:mr-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:font-mono file:text-[10px] file:uppercase file:tracking-[0.15em] file:text-ink"
          />
        </Field>
        <Field label="…or paste a photo link">
          <input name="imageUrl" type="url" className={inputCls} placeholder="https://…" />
        </Field>
      </div>
      {p && (
        <div className="mt-4 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={p.image}
            alt=""
            className="h-14 w-14 rounded-md border border-line object-cover"
          />
          <p className="text-[11px] text-fog/70">Current photo</p>
        </div>
      )}

      <div className="mt-6 flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="h-10 rounded-md bg-accent px-6 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-ink transition hover:bg-mist disabled:opacity-50"
        >
          {pending ? "Saving…" : p ? "Save piece" : "Add piece"}
        </button>
        <Feedback state={state} />
      </div>
    </form>
  );
}

export function DeleteProductForm({ slug, name }: { slug: string; name: string }) {
  const [state, action, pending] = useActionState(deleteProductAction, null);
  return (
    <form
      action={action}
      className="mt-4 border-t border-line/40 pt-4"
      onSubmit={(e) => {
        if (!confirm(`Remove “${name}” from the site? This can't be undone.`)) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="slug" value={slug} />
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="h-9 rounded-md border border-line px-4 font-mono text-[10px] uppercase tracking-[0.18em] text-fog transition hover:border-mist hover:text-mist disabled:opacity-50"
        >
          {pending ? "Removing…" : "Remove piece"}
        </button>
        <Feedback state={state} />
      </div>
    </form>
  );
}

export function SeedForm() {
  const [state, action, pending] = useActionState(seedAction, null);
  return (
    <form action={action} className="flex flex-wrap items-center gap-4">
      <button
        type="submit"
        disabled={pending}
        className="h-10 rounded-md border border-accent/60 px-5 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-accent transition hover:bg-accent hover:text-ink disabled:opacity-50"
      >
        {pending ? "Loading…" : "Load current pieces into the database"}
      </button>
      <Feedback state={state} />
    </form>
  );
}
