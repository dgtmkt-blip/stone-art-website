#!/usr/bin/env node
/**
 * Pull the catalogue + certification downloads list from Neon →
 * lib/data/downloads.json. Shape mirrors the existing `downloadGroups`
 * export in lib/data/downloads.ts so the public pages can swap to it
 * with no component changes. Runs on every `npm run build`.
 */

import { writeFileSync, existsSync, copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { neon } from "@neondatabase/serverless";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = resolve(__dirname, "..", "lib/data/downloads.json");
const BACKUP_PATH = OUT_PATH + ".prev";

const FALLBACK_URL =
  "postgresql://stoneart_app:npg_2rt4bDocnBJd@ep-summer-pond-biyhvbdm-pooler.c-5.ap-southeast-1.aws.neon.tech/stoneart?channel_binding=require&sslmode=require";

const url = process.env.DATABASE_URL || FALLBACK_URL;
const sql = neon(url);

try {
  const rows = await sql`
    SELECT group_key, slug, label, description, file_url, thumb_url, size_label
    FROM downloads
    WHERE archived_at IS NULL
    ORDER BY group_key, sort_order, label
  `;

  const out = {
    catalogue:     { key: "catalogue",     title: "Product Catalogues",            subtitle: "The complete Stoneart product reference across both ranges.", files: [] },
    certification: { key: "certification", title: "Certifications & Test Reports", subtitle: "Independent certifications and lab reports for Stoneart.",    files: [] },
  };
  for (const r of rows) {
    if (!out[r.group_key]) continue;
    out[r.group_key].files.push({
      slug: r.slug,
      label: r.label,
      description: r.description || "",
      file: r.file_url,
      thumb: r.thumb_url || "",
      sizeLabel: r.size_label || "",
    });
  }

  if (existsSync(OUT_PATH)) copyFileSync(OUT_PATH, BACKUP_PATH);
  writeFileSync(OUT_PATH, JSON.stringify(out, null, 2) + "\n", "utf8");
  console.log(`[pull-downloads] wrote ${rows.length} rows → ${OUT_PATH}`);
} catch (err) {
  console.error("[pull-downloads] failed:", err.message);
  console.error("[pull-downloads] keeping existing lib/data/downloads.json.");
  process.exit(0);
}
