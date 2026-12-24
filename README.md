# Stoneart — Website Redesign (v2)

Premium architectural material brand site for **Stoneart** by **Panelart Decor Pvt Ltd**, Kolkata. Built with Next.js (App Router), TypeScript and Tailwind CSS.

This branch (`redesign-v2`) is a ground-up redesign. It does not touch `main`, which still holds the live v1 static site.

## Stack

- **Next.js 16** (App Router, Turbopack) — static export
- **TypeScript**
- **Tailwind CSS v4** (design tokens in `app/globals.css` via `@theme`)
- **Cloudflare Workers** — the same Worker serves the static site and three POST routes (`/api/leads`, `/api/inquiries`, `/api/download-requests`) from `worker/index.ts`
- **Neon** (Postgres) — `leads`, `inquiries`, `download_requests` tables. Writes only through the Worker, never from the browser.
- **Resend** — admin + prospect notification emails, fired by the Worker right after each insert

## Getting started

```bash
npm install
npm run dev
```

Form submissions only work in the deployed Worker — `next dev` doesn't run `worker/index.ts`, so the three `/api/*` routes 404 in local dev. Everything else renders normally.

```bash
npm run build   # production build
npm run lint     # ESLint
```

## Content architecture — READ THIS BEFORE EDITING CONTENT

All business content lives in `lib/data/`, separate from UI components:

- `lib/data/catalogue.json` + `lib/data/products.ts` — the product catalogue (real data, **generated** — see "Updating the product catalogue" below; don't hand-edit the JSON)
- `lib/data/projects.ts` — project gallery entries (**currently placeholder data**)
- `content/blog/*.md` — blog articles (`lib/blog.ts` reads them). Each file starts with a `---` settings block (title, description, date, category, image, imageAlt, optional updated) followed by the article in plain Markdown (`##`/`###` headings, lists, `[links](/path)`, pipe tables, **bold**/*italic*). Add a new post by adding a new `.md` file here — no code changes needed.
- `lib/data/navigation.ts` — global nav + footer structure
- `lib/data/site-settings.ts` — company info, contact details, material disclaimer

## Updating the product catalogue

Products come from the `Product` folder (one level above this repo): the catalogue CSV plus the `Natural Stone` and `Poly Stone` photo folders. To refresh the site after changing them:

```bash
node scripts/import-catalogue.mjs
```

This rewrites `lib/data/catalogue.json` and copies/resizes the photos into `public/images/products/`, and prints a report (products without a photo, photos nobody uses, data it had to normalise). Photos are matched to products by name; anything the CSV can't express — a photo with a different name, a product's photo-to-product pairing for the numbered Poly Stone photos, which products feature on the homepage when none are marked "Yes" — goes in `scripts/catalogue-config.json`.

## Images

Product photography is real (see above). The homepage images and the ten wide page banners come from the `Website Images` folder; refresh them with `node scripts/import-site-images.mjs` (the file list at the top of that script says which image goes where). Anything without a photo yet — the Products pages' banner, project imagery, category tiles — is still a CSS-generated stone-toned placeholder (`components/StoneSwatch.tsx`). A product without a photo falls back to the same placeholder, tinted by its colour family.

## Deployment

Deployed to **Cloudflare Workers**. `next build` produces the static export in `out/`, then `npx wrangler deploy` uploads that plus `worker/index.ts`. The Worker routes `/api/*` to its own handlers (which talk to Neon + Resend) and falls through to the static assets binding for everything else. See `wrangler.jsonc`.

Two secrets must be set on the Worker (both already configured):

```bash
printf '%s' '<Neon pooled connection string>' | npx wrangler secret put DATABASE_URL
printf '%s' '<Resend API key>'               | npx wrangler secret put RESEND_API_KEY
```

The Neon project is `small-bar-46256741` (region AWS ap-southeast-1 Singapore), database `stoneart`. Resend sends from the verified `panelart.in` domain.
