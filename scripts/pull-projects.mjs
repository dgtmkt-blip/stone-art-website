#!/usr/bin/env node
/**
 * Pull projects + their galleries from Neon → lib/data/projects.json.
 * Shape matches the existing Project type so the public pages read it
 * without component rewrites. Runs on every `npm run build`.
 */

import { writeFileSync, existsSync, copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { neon } from "@neondatabase/serverless";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = resolve(__dirname, "..", "lib/data/projects.json");
const BACKUP_PATH = OUT_PATH + ".prev";

const FALLBACK_URL =
  "postgresql://stoneart_app:npg_2rt4bDocnBJd@ep-summer-pond-biyhvbdm-pooler.c-5.ap-southeast-1.aws.neon.tech/stoneart?channel_binding=require&sslmode=require";

const url = process.env.DATABASE_URL || FALLBACK_URL;
const sql = neon(url);

try {
  const projects = await sql`
    SELECT id, slug, title, location, category, year, architect, description,
           cover_tone, cover_image_url, products_used, featured, sort_order,
           meta_title, meta_description
    FROM projects
    WHERE archived_at IS NULL
    ORDER BY sort_order ASC, title ASC
  `;

  const images = await sql`
    SELECT project_id, image_url, alt, tone, sort_order
    FROM project_images
    ORDER BY project_id, sort_order
  `;

  const byProject = new Map();
  for (const img of images) {
    if (!byProject.has(img.project_id)) byProject.set(img.project_id, []);
    byProject.get(img.project_id).push({
      src: img.image_url || "",
      alt: img.alt || "",
      tone: img.tone || "slate",
    });
  }

  const out = projects.map((p) => ({
    id: `proj-${p.slug}`,
    slug: p.slug,
    title: p.title,
    location: p.location || undefined,
    category: p.category,
    year: p.year || undefined,
    architect: p.architect || undefined,
    productsUsed: Array.isArray(p.products_used) ? p.products_used : [],
    description: p.description || "",
    coverTone: p.cover_tone || "slate",
    coverImageUrl: p.cover_image_url || "",
    metaTitle: p.meta_title || "",
    metaDescription: p.meta_description || "",
    featured: !!p.featured,
    gallery: byProject.get(p.id) || [],
  }));

  if (existsSync(OUT_PATH)) copyFileSync(OUT_PATH, BACKUP_PATH);
  writeFileSync(OUT_PATH, JSON.stringify(out, null, 2) + "\n", "utf8");
  console.log(`[pull-projects] wrote ${out.length} projects → ${OUT_PATH}`);
} catch (err) {
  console.error("[pull-projects] failed:", err.message);
  console.error("[pull-projects] keeping existing lib/data/projects.json.");
  process.exit(0);
}
