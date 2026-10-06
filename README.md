# 🧶 Crochet Shop Website

Handmade crochet keychain & plushie shop — **Next.js 16 + Tailwind CSS 4 + TypeScript**.

## Run it

```bash
npm install
npm run dev        # → http://localhost:3000
npm run build      # production build
```

## Make it hers (5-minute setup)

Everything brand-related lives in **two files**:

| File | What to change |
|---|---|
| [`src/lib/site.ts`](src/lib/site.ts) | Business name, Instagram handle, email, currency |
| [`src/lib/products.ts`](src/lib/products.ts) | Products: names, prices, descriptions, photos, status |

### Replace the placeholder photos
The current SVGs are cute placeholders (regenerate with `node scripts/gen-art.mjs`).
For real photos:

1. Add jpg/png/webp files to `public/products/`
2. In `products.ts`, point each product's `image` at the new file, e.g. `"/products/bunny.jpg"`
3. Delete unused `.svg` files

### Where things are
- **Theme & colors** — `src/app/globals.css` (`@theme` block)
- **Header nav / footer links** — `src/components/Header.tsx`, `src/components/Footer.tsx`
- **Pages** — `src/app/page.tsx` (home), `src/app/shop/`, `src/app/about/`, `src/app/custom-orders/`, `src/app/contact/`

## She can edit it herself: the Studio Admin (`/admin`)

A private dashboard at **/admin** where she logs in with a password and edits
products, prices, statuses and photos in plain forms — no code, no GitHub.
Changes appear on the site immediately. Until the database is connected, the
site automatically runs on the built-in data in `site.ts` / `products.ts`
(and the first visit to /admin offers to copy that data into the database).

### One-time setup (~5 minutes in the Vercel dashboard)

1. **Password** — Project → Settings → Environment Variables → add
   `ADMIN_PASSWORD` with a long password (this is her login).
2. **Database** — Project → Storage → Create Database → **Postgres** →
   connect it to this project. Vercel adds `POSTGRES_URL` automatically.
3. **Photo storage** — Project → Storage → Create **Blob** store → connect.
   Adds `BLOB_READ_WRITE_TOKEN` automatically.
4. **Redeploy** (Deployments → ⋯ → Redeploy) so the new variables apply.
5. Open **yoursite.com/admin**, log in, and press
   *“Load current pieces into the database”* — the catalog becomes editable.

Local development: copy `.env.example` to `.env.local` and fill in the same
values. Without them, the site and admin run in fallback mode (no database),
which is fine for design work.

### How the fallback works

Every storefront page reads products/settings through `src/lib/db.ts` →
`src/lib/config.ts`. If the database is missing or errors, those helpers
return the built-in data instead, so the site never goes dark because of the
DB. The admin page shows a “Not connected” banner in that state.

## Deploy (free)

1. Push this folder to a GitHub repo
2. Sign in at [vercel.com](https://vercel.com) with GitHub → **Import** the repo
3. Deploy. Then add her custom domain in Vercel settings — HTTPS is automatic.

## Ordering flow

Customers order through **Instagram DMs**: every order button opens a DM chat
(`ig.me/m/<handle>`), product buttons pre-fill the item name, and the custom
order form pre-fills type + idea. Payments happen over DM via the payment
method of her choice — the website never handles payment info.
