#!/usr/bin/env node
/**
 * One-shot: read every content/blog/*.md and upsert into Neon blog_posts.
 * Safe to re-run — uses ON CONFLICT on slug. Kept here as a historical
 * record of how the posts were migrated; not part of the build.
 */

import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { neon } from "@neondatabase/serverless";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIR = resolve(__dirname, "..", "content", "blog");

const FALLBACK_URL =
  "postgresql://stoneart_app:npg_2rt4bDocnBJd@ep-summer-pond-biyhvbdm-pooler.c-5.ap-southeast-1.aws.neon.tech/stoneart?channel_binding=require&sslmode=require";

const sql = neon(process.env.DATABASE_URL || FALLBACK_URL);

const files = readdirSync(DIR).filter((f) => f.endsWith(".md") && !f.startsWith("_"));
let n = 0;
let sortOrder = 10;

for (const file of files) {
  const raw = readFileSync(join(DIR, file), "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) { console.warn("skip (no front matter):", file); continue; }
  const meta = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
  }
  const slug = file.replace(/\.md$/, "");
  const body = m[2].trim();
  if (!meta.title || !meta.date || !meta.category) { console.warn("skip (missing front-matter fields):", file); continue; }

  await sql`
    INSERT INTO blog_posts (slug, title, description, body, date, updated, category, image, image_alt, sort_order)
    VALUES (
      ${slug}, ${meta.title}, ${meta.description || null}, ${body},
      ${meta.date}, ${meta.updated || null}, ${meta.category},
      ${meta.image || null}, ${meta.imageAlt || null}, ${sortOrder}
    )
    ON CONFLICT (slug) DO UPDATE SET
      title = EXCLUDED.title,
      description = EXCLUDED.description,
      body = EXCLUDED.body,
      date = EXCLUDED.date,
      updated = EXCLUDED.updated,
      category = EXCLUDED.category,
      image = EXCLUDED.image,
      image_alt = EXCLUDED.image_alt,
      updated_at = now()
  `;
  n++;
  sortOrder += 10;
}

console.log(`Upserted ${n} posts.`);
