#!/usr/bin/env node
/**
 * Pull products from Neon and write them to lib/data/catalogue.json.
 *
 * Runs automatically as a `prebuild` step, so `npm run build` always
 * uses the latest content from the admin. Also safe to run on its own.
 *
 * Reads DATABASE_URL from the environment; falls back to the hard-coded
 * Neon pooled connection string so the build works in CI/CD without
 * extra env config.
 */

import { writeFileSync, existsSync, copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { neon } from "@neondatabase/serverless";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = resolve(__dirname, "..", "lib/data/catalogue.json");
const BACKUP_PATH = OUT_PATH + ".prev";

const FALLBACK_URL =
  "postgresql://stoneart_app:npg_2rt4bDocnBJd@ep-summer-pond-biyhvbdm-pooler.c-5.ap-southeast-1.aws.neon.tech/stoneart?channel_binding=require&sslmode=require";

const url = process.env.DATABASE_URL || FALLBACK_URL;
const sql = neon(url);

try {
  const rows = await sql`
    SELECT
      p.id, p.slug, p.code, p.category, p.name, p.collection,
      p.colour_family, p.finish, p.type_label,
      p.short_description, p.description,
      p.sheet_sizes, p.thickness, p.weight, p.backing,
      p.features, p.applications, p.featured, p.sort_order,
      p.meta_title, p.meta_description, p.focus_keyword,
      p.meta_keywords, p.og_title, p.og_description,
      (SELECT m.url FROM product_images pi JOIN media m ON m.id = pi.media_id
         WHERE pi.product_id = p.id AND pi.role = 'primary' LIMIT 1)      AS img_primary,
      (SELECT m.url FROM product_images pi JOIN media m ON m.id = pi.media_id
         WHERE pi.product_id = p.id AND pi.role = 'thumb' LIMIT 1)        AS img_thumb,
      (SELECT m.url FROM product_images pi JOIN media m ON m.id = pi.media_id
         WHERE pi.product_id = p.id AND pi.role = 'detail' LIMIT 1)       AS img_detail,
      (SELECT m.url FROM product_images pi JOIN media m ON m.id = pi.media_id
         WHERE pi.product_id = p.id AND pi.role = 'detail-thumb' LIMIT 1) AS img_detail_thumb
    FROM products p
    WHERE p.archived_at IS NULL
    ORDER BY p.category, p.sort_order, p.name
  `;

  const catalogue = rows.map((r) => {
    const images =
      r.img_primary || r.img_thumb
        ? {
            primary: r.img_primary || r.img_thumb,
            thumb: r.img_thumb || r.img_primary,
            ...(r.img_detail ? { detail: r.img_detail } : {}),
            ...(r.img_detail_thumb ? { detailThumb: r.img_detail_thumb } : {}),
          }
        : null;

    return {
      id: idFromCode(r.code, r.category),
      code: r.code,
      slug: r.slug,
      name: r.name,
      category: r.category,
      collection: r.collection || "",
      colourFamily: r.colour_family || "",
      finish: r.finish || "",
      sheetSizes: r.sheet_sizes || [],
      thickness: r.thickness || "",
      ...(r.weight ? { weight: r.weight } : {}),
      backing: r.backing || "",
      features: r.features || [],
      applications: r.applications || [],
      featured: !!r.featured,
      shortDescription: r.short_description || "",
      description: r.description || "",
      typeLabel: r.type_label || "",
      images,
      seo: {
        metaTitle: r.meta_title || "",
        metaDescription: r.meta_description || "",
        focusKeyword: r.focus_keyword || "",
        metaKeywords: r.meta_keywords || [],
        ogTitle: r.og_title || "",
        ogDescription: r.og_description || "",
      },
    };
  });

  if (existsSync(OUT_PATH)) copyFileSync(OUT_PATH, BACKUP_PATH);
  writeFileSync(OUT_PATH, JSON.stringify(catalogue, null, 2) + "\n", "utf8");

  const byCategory = catalogue.reduce((acc, p) => ((acc[p.category] = (acc[p.category] || 0) + 1), acc), {});
  console.log(
    `[pull-catalogue] wrote ${catalogue.length} products ` +
      `(${Object.entries(byCategory).map(([k, v]) => `${k}: ${v}`).join(", ")}) ` +
      `to ${OUT_PATH.replace(process.cwd() + "/", "").replace(process.cwd() + "\\", "")}`
  );
} catch (err) {
  console.error("[pull-catalogue] failed:", err.message);
  console.error("[pull-catalogue] keeping existing lib/data/catalogue.json so the build can still succeed.");
  process.exit(0);
}

// Rebuild the old "ns-001 / ps-001" ids from the code. The ids were purely
// cosmetic (used as React keys in the gallery), so a fresh deterministic
// mapping is fine — no external integration depends on the specific value.
function idFromCode(code, category) {
  const n = String(code || "").replace(/\D+/g, "");
  return `${category === "poly-stone" ? "ps" : "ns"}-${n.padStart(3, "0")}`;
}
