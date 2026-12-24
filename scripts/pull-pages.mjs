#!/usr/bin/env node
/**
 * Pull editable page content from Neon → lib/data/pages.json.
 * Keyed by slug. Runs on every `npm run build` so what the admin saves
 * is what the public site ships.
 *
 * Falls back silently to the existing file on error so a build never
 * breaks because the DB is unreachable.
 */

import { writeFileSync, existsSync, copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { neon } from "@neondatabase/serverless";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = resolve(__dirname, "..", "lib/data/pages.json");
const BACKUP_PATH = OUT_PATH + ".prev";

const FALLBACK_URL =
  "postgresql://stoneart_app:npg_2rt4bDocnBJd@ep-summer-pond-biyhvbdm-pooler.c-5.ap-southeast-1.aws.neon.tech/stoneart?channel_binding=require&sslmode=require";

const url = process.env.DATABASE_URL || FALLBACK_URL;
const sql = neon(url);

try {
  const rows = await sql`
    SELECT slug, title, meta_title, meta_description, sections
    FROM pages
    ORDER BY slug
  `;

  const out = {};
  for (const r of rows) {
    out[r.slug] = {
      slug: r.slug,
      title: r.title || "",
      metaTitle: r.meta_title || "",
      metaDescription: r.meta_description || "",
      sections: r.sections || {},
    };
  }

  if (existsSync(OUT_PATH)) copyFileSync(OUT_PATH, BACKUP_PATH);
  writeFileSync(OUT_PATH, JSON.stringify(out, null, 2) + "\n", "utf8");
  console.log(`[pull-pages] wrote ${rows.length} pages to ${OUT_PATH.replace(process.cwd() + "/", "").replace(process.cwd() + "\\", "")}`);
} catch (err) {
  console.error("[pull-pages] failed:", err.message);
  console.error("[pull-pages] keeping existing lib/data/pages.json.");
  process.exit(0);
}
