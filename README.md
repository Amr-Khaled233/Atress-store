# ATREES — Men's Fashion & More

![atress-store cover](docs/cover.jpg)

**Live:** https://atress-store.vercel.app · Bilingual men's fashion catalogue with WhatsApp ordering.

A premium **catalogue showcase** for a men's fashion store. Visitors browse products and order
through WhatsApp — there is no cart, no checkout and no customer accounts, by design.

Built with **Next.js 15 (App Router)**, **Prisma + Postgres**, **Vercel Blob** and **Tailwind CSS**,
ready to deploy on **Vercel**.

---

## Features

### Storefront

| Page | Route | What it does |
| --- | --- | --- |
| Home | `/` | Hero (editable), featured categories, featured products, promo banners, trending, about + WhatsApp CTA |
| Categories | `/categories` | Every collection as a card with its product count |
| Category | `/category/[slug]` | Products in one collection, with filters |
| All products | `/products` | Full catalogue with category / price / stock filters, search, sorting and pagination |
| Product | `/product/[slug]` | Image gallery with zoom, price and discount, sizes, colours, stock state, **"Ask about this product"** on WhatsApp, related items |
| About | `/about` | Editable brand story |
| Contact | `/contact` | WhatsApp, phone, email, address, socials |

- **Floating WhatsApp button** on every storefront page, opening a chat with the number set in the
  dashboard. Product pages pre-fill the message with the product name and price.
- Fully **responsive** (mobile drawer nav, mobile filter sheet, responsive tables).
- **Bilingual (English / Arabic) with full RTL**, and a **light / dark theme** — both switchable from the header.
- SEO: per-page metadata, Open Graph, `robots.txt`, and `Product` JSON-LD on product pages.

### Admin dashboard (`/admin`)

- **Secure login** — bcrypt-hashed passwords, signed HTTP-only JWT session cookie (8 h), all
  `/admin/*` routes gated by middleware **and** re-checked server-side.
- **Products** — full CRUD: name (+ Arabic), description, price, compare-at price, currency, multiple
  images, sizes, colours, category, stock / featured / new flags, sort order. Inline toggles in the
  list, plus search and filters.
- **Categories** — full CRUD with cover image, description, homepage visibility and ordering.
  Deleting a category cascades to its products and cleans up their images.
- **Analytics** — an exact **per-product view counter**, a table ranked most-viewed → least-viewed
  with share-of-total bars, a 14-day trend chart, today / 7-day / unique-visitor totals, and
  per-product or global counter resets.
- **Homepage editor** — hero headline, sub-headline, background image, CTA, about block, promo
  banners, and an overview of what is featured.
- **Settings** — the WhatsApp number and default message (with a live link preview and a test
  button), store name, tagline, currency, contact details, social links, admin password change, and
  a system-status panel.
- **Dashboard** — product / category / view totals, most-viewed and recently-added lists, quick
  actions.

### Languages — English & Arabic

The whole storefront ships in both languages, with a switch in the header (and in the mobile
drawer). Picking a language sets a cookie, so the **server** renders the right language and the
right text direction on the very next request — no flash of the wrong language, and the choice
survives a reload.

- `<html lang dir>` flips to `ar` / `rtl`, and the layout mirrors automatically.
- UI copy lives in one place: `src/lib/i18n/dictionaries.ts`.
- **Catalogue content is bilingual too.** Products and categories have an Arabic name and an Arabic
  description, and the hero, about block, tagline and WhatsApp message each have an Arabic version —
  all editable in the dashboard. Anything left empty falls back to the English text, so a
  half-translated catalogue still reads correctly.
- The WhatsApp enquiry message is composed in the visitor's language, using the Arabic product name.

### Dark mode

A light/dark switch sits next to the language switch. The choice is stored per browser and defaults
to the visitor's system preference. A tiny inline script applies the theme before the first paint,
so there is no white flash on load.

### Motion

Sections and product cards fade in as they scroll into view, the hero staggers in, cards lift on
hover, and primary buttons catch a light sweep. Everything is wrapped so that a visitor with
"reduce motion" enabled in their OS gets the content immediately, with no animation.

### How the view counter works

`ViewTracker` fires once per product page, 1.2 s after load (so instant bounces and prefetches are
not counted). `POST /api/products/[id]/view` then increments `Product.views` and writes a
`ProductView` row for the time-series chart. Repeat hits from the same IP within 60 seconds are
de-duplicated, so refreshing a page cannot inflate the number.

---

## Getting started locally

### 1. Install

```bash
npm install
```

### 2. Configure the environment

```bash
cp .env.example .env
```

Then fill in `.env`:

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | Pooled Postgres connection used at runtime |
| `DIRECT_URL` | yes | Direct (non-pooled) connection for migrations / `db push` |
| `AUTH_SECRET` | yes | Signs the admin session cookie — 32+ random characters |
| `BLOB_READ_WRITE_TOKEN` | for uploads | Vercel Blob store token; without it image uploads are disabled (everything else works) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | local only | The first admin account. Needed on your machine, **not** on Vercel. Leave the password blank and the seed generates a strong one and prints it once. You can delete both lines after seeding |
| `WHATSAPP_NUMBER` | optional | WhatsApp number the seed writes into settings (changeable later in the dashboard) |

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 3. Create the tables and seed

```bash
npm run db:push    # creates the tables
npm run db:seed    # admin user + settings + 6 categories + 12 demo products
```

### 4. Run

```bash
npm run dev
```

- Storefront → <http://localhost:3000>
- Admin → <http://localhost:3000/admin> (sign in with the email and password the seed printed)

> The demo products are seeded **without images**, so open each one in the dashboard and upload photos.
> Change the admin password from **Admin → Settings** right after your first sign-in.
>
> Re-running the seed never changes an existing admin password.

---

## Deploying to Vercel

### 1. Push the code to GitHub, then import the repo on Vercel

Framework preset **Next.js** is detected automatically. The build command is
`prisma generate && next build` (already in `package.json`).

### 2. Add a Postgres database

In your Vercel project: **Storage → Create Database → Postgres** (Neon). Vercel injects a set of
connection strings. Map them to what Prisma expects:

| Prisma expects | Set it to |
| --- | --- |
| `DATABASE_URL` | the **pooled** connection string (contains `-pooler`) |
| `DIRECT_URL` | the **direct** connection string (no `-pooler`) |

If the integration only gives you `POSTGRES_PRISMA_URL` / `POSTGRES_URL_NON_POOLING`, add
`DATABASE_URL` and `DIRECT_URL` as environment variables with those same values.

### 3. Add a Blob store for images

**Storage → Create → Blob**, and connect it to the project. `BLOB_READ_WRITE_TOKEN` is injected
automatically.

### 4. Add the remaining environment variables

Only **`AUTH_SECRET`** has to be added by hand (Production, and Preview if you use it) — `DATABASE_URL`,
`DIRECT_URL` come from step 2 and `BLOB_READ_WRITE_TOKEN` from step 3.

`ADMIN_EMAIL` / `ADMIN_PASSWORD` are **not** needed on Vercel: the seed runs from your own machine.
Adding them to the dashboard would put your admin password in the project settings for no benefit.

### 5. Create the tables and the first admin

From your machine, pointing at the production database:

```bash
# .env with the production DATABASE_URL / DIRECT_URL
npm run db:push
npm run db:seed
```

Then redeploy (or just open the site). Visit `/admin`, sign in, and change the password.

> Before the database is connected the site still renders — every page falls back to empty states
> and the login page tells you which variables are missing.

---

## Image uploads

Images are uploaded **from the browser straight to Vercel Blob** via `/api/blob/upload`, which issues
a short-lived, admin-only token. Bytes never pass through a server action, so uploads are not
limited by Vercel's 4.5 MB request-body cap — up to **12 MB per image**, 10 images per product.
Removing an image from a product (or deleting the product) deletes the blob too.

---

## Project structure

```
prisma/
  schema.prisma            Product, Category, ProductView, Settings, Banner, AdminUser
  seed.ts                  First admin, settings, demo catalogue
src/
  app/
    (store)/               Storefront: home, categories, category, products, product, about, contact
    admin/
      login/               Public sign-in page
      (dashboard)/         Protected: dashboard, products, categories, analytics, homepage, settings
      actions.ts           All server actions (auth + CRUD + settings + analytics resets)
    api/
      blob/upload/         Client-upload token endpoint (admin only)
      products/[id]/view/  View counter
  components/              Storefront components + components/admin/* for the dashboard
  lib/
    db.ts                  Prisma client + safeQuery fallback
    auth.ts                bcrypt + session cookie (Node)
    session.ts             JWT sign/verify (edge-safe, used by middleware)
    blob.ts                Blob URL helpers + cleanup
    queries.ts             Storefront reads
    settings.ts            Settings singleton
    filters.ts, utils.ts   URL filter parsing, formatting, slugs, WhatsApp links
  middleware.ts            Gates /admin/*
```

---

## Design system

Brand colours are defined once in `tailwind.config.ts`:

- `forest` — dark green, the primary brand colour
- `gunmetal` — black / dark grey, secondary
- `silver` — metallic silver / white, backgrounds and surfaces
- `gold` — a restrained accent for discounts and rules

Typography is sharp and bold: **Oswald** for display headings (uppercase, wide tracking), **Inter**
for body copy, **Cairo** for Arabic (used automatically when the site is in Arabic).

Dark mode is class-based (`darkMode: "class"` in `tailwind.config.ts`): components carry `dark:`
variants and the theme is toggled by a `dark` class on `<html>`. Reusable classes (`.btn-primary`, `.card`, `.input`, `.badge`,
`.eyebrow`, …) live in `src/app/globals.css`.

### The logo

The brand logo lives at `public/logo.jpeg` and is used as the social-share (Open Graph) image.

For the header and footer, the mark from that logo — the mirrored **Ǝ E** monogram — is redrawn as
vector geometry in `src/components/Logo.tsx`, so it stays crisp at every size and sits cleanly on
both the light header and the dark footer (the original artwork has a baked-in metallic background
that would show as a grey box). The wordmark picks out the middle **EE** in brand green, matching
the logo. The browser-tab icon is `src/app/icon.svg`.

To swap in different artwork, replace `public/logo.jpeg` and, if you have a transparent PNG/SVG,
substitute the `<svg>` inside `LogoMark` with `<Image src="/your-logo.svg" … />`.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | `prisma generate` + production build |
| `npm start` | Serve the production build |
| `npm run db:push` | Sync the schema to the database |
| `npm run db:seed` | Seed admin, settings and the demo catalogue |
| `npm run db:studio` | Prisma Studio (browse the data) |

---

## Security notes

- Admin passwords are hashed with bcrypt (cost 12) — never stored in plain text.
- The session cookie is `httpOnly`, `sameSite=lax`, `secure` in production, and signed with
  `AUTH_SECRET`; a tampered or expired token is rejected and cleared.
- Every admin route is protected twice: in `middleware.ts` and again in the dashboard layout. Every
  server action calls `requireSession()` before touching data.
- The upload endpoint refuses anonymous requests, and restricts type and size.
- `/admin` and `/api` are excluded from search indexing.
