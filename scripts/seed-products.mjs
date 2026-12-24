#!/usr/bin/env node
/**
 * Seed Neon `products`, `media`, `product_images` from lib/data/catalogue.json.
 * Safe to re-run — upserts by (category, slug).
 *
 * Usage:
 *   DATABASE_URL='postgresql://...' node scripts/seed-products.mjs
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { neon } from "@neondatabase/serverless";

const __dirname = dirname(fileURLToPath(import.meta.url));
const catalogue = JSON.parse(readFileSync(resolve(__dirname, "..", "lib/data/catalogue.json"), "utf8"));

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL env var is required.");
  process.exit(1);
}
const sql = neon(url);

const IMAGE_ROLES = [
  ["primary", "primary"],
  ["thumb", "thumb"],
  ["detail", "detail"],
  ["detailThumb", "detail-thumb"],
];

let inserted = 0;
let imagesLinked = 0;
let i = 0;
for (const p of catalogue) {
  i += 1;
  process.stdout.write(`\r[${i}/${catalogue.length}] ${p.category}/${p.slug}${" ".repeat(20)}`);

  const [row] = await sql`
    INSERT INTO products (
      slug, code, category, name, collection, colour_family, finish, type_label,
      short_description, description,
      sheet_sizes, thickness, weight, backing,
      features, applications, featured, sort_order
    ) VALUES (
      ${p.slug}, ${p.code}, ${p.category}, ${p.name},
      ${p.collection}, ${p.colourFamily}, ${p.finish}, ${p.typeLabel},
      ${p.shortDescription}, ${p.description},
      ${p.sheetSizes || []}, ${p.thickness}, ${p.weight || null}, ${p.backing},
      ${p.features || []}, ${p.applications || []}, ${!!p.featured}, ${i}
    )
    ON CONFLICT (category, slug) DO UPDATE SET
      code              = EXCLUDED.code,
      name              = EXCLUDED.name,
      collection        = EXCLUDED.collection,
      colour_family     = EXCLUDED.colour_family,
      finish            = EXCLUDED.finish,
      type_label        = EXCLUDED.type_label,
      short_description = EXCLUDED.short_description,
      description       = EXCLUDED.description,
      sheet_sizes       = EXCLUDED.sheet_sizes,
      thickness         = EXCLUDED.thickness,
      weight            = EXCLUDED.weight,
      backing           = EXCLUDED.backing,
      features          = EXCLUDED.features,
      applications      = EXCLUDED.applications,
      featured          = EXCLUDED.featured,
      updated_at        = now()
    RETURNING id
  `;
  inserted += 1;

  if (!p.images) continue;

  // Clear existing image links for this product (idempotent re-seed)
  await sql`DELETE FROM product_images WHERE product_id = ${row.id}`;

  for (const [field, role] of IMAGE_ROLES) {
    const url = p.images?.[field];
    if (!url) continue;

    // Look up an existing media row by URL, or create one
    const existing = await sql`SELECT id FROM media WHERE url = ${url}`;
    let mediaId;
    if (existing.length) {
      mediaId = existing[0].id;
    } else {
      const [m] = await sql`
        INSERT INTO media (url, mime_type, alt)
        VALUES (${url}, ${"image/webp"}, ${`${p.name} ${p.typeLabel || ""}`.trim()})
        RETURNING id
      `;
      mediaId = m.id;
    }

    await sql`
      INSERT INTO product_images (product_id, media_id, role, sort_order)
      VALUES (${row.id}, ${mediaId}, ${role}, 0)
      ON CONFLICT (product_id, media_id, role) DO NOTHING
    `;
    imagesLinked += 1;
  }
}

process.stdout.write("\n");
console.log(`Upserted ${inserted} products, linked ${imagesLinked} image rows.`);
