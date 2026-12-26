#!/usr/bin/env node
/**
 * Pull blog posts from Neon → lib/data/blog-posts.json.
 * Shape mirrors the BlogPost type in lib/blog.ts so the public pages read
 * it without component rewrites. Runs on every `npm run build`.
 */

import { writeFileSync, existsSync, copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { neon } from "@neondatabase/serverless";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = resolve(__dirname, "..", "lib/data/blog-posts.json");
const BACKUP_PATH = OUT_PATH + ".prev";

const FALLBACK_URL =
  "postgresql://stoneart_app:npg_2rt4bDocnBJd@ep-summer-pond-biyhvbdm-pooler.c-5.ap-southeast-1.aws.neon.tech/stoneart?channel_binding=require&sslmode=require";

const sql = neon(process.env.DATABASE_URL || FALLBACK_URL);

const FAQ_HEADINGS = /^(common|frequently asked|questions people ask|common specification|faq)/i;

function extractFaqs(body) {
  const lines = body.split("\n");
  let inFaq = false;
  const faqs = [];
  let current = null;
  const flush = () => {
    if (current && current.answer.length) {
      faqs.push({ question: current.question, answer: current.answer.join(" ").replace(/\s+/g, " ").trim() });
    }
    current = null;
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) { flush(); inFaq = FAQ_HEADINGS.test(h2[1]); continue; }
    if (!inFaq) continue;
    const h3 = line.match(/^###\s+(.+)$/);
    if (h3) { flush(); current = { question: h3[1].trim(), answer: [] }; continue; }
    if (current && line.trim()) current.answer.push(line.trim());
  }
  flush();
  return faqs.map((f) => ({
    question: f.question,
    answer: f.answer.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1"),
  }));
}

try {
  const rows = await sql`
    SELECT slug, title, description, body, date, updated, category, image, image_alt,
           meta_title, meta_description
    FROM blog_posts
    WHERE archived_at IS NULL AND published = true
    ORDER BY date DESC
  `;

  const out = rows.map((r) => {
    const body = r.body || "";
    return {
      slug: r.slug,
      title: r.title,
      description: r.description || "",
      date: typeof r.date === "string" ? r.date : new Date(r.date).toISOString().slice(0, 10),
      updated: r.updated ? (typeof r.updated === "string" ? r.updated : new Date(r.updated).toISOString().slice(0, 10)) : undefined,
      category: r.category,
      image: r.image || "",
      imageAlt: r.image_alt || "",
      metaTitle: r.meta_title || "",
      metaDescription: r.meta_description || "",
      readingMinutes: Math.max(1, Math.ceil(body.split(/\s+/).length / 200)),
      body,
      faqs: extractFaqs(body),
    };
  });

  if (existsSync(OUT_PATH)) copyFileSync(OUT_PATH, BACKUP_PATH);
  writeFileSync(OUT_PATH, JSON.stringify(out, null, 2) + "\n", "utf8");
  console.log(`[pull-posts] wrote ${out.length} posts → ${OUT_PATH}`);
} catch (err) {
  console.error("[pull-posts] failed:", err.message);
  console.error("[pull-posts] keeping existing lib/data/blog-posts.json.");
  process.exit(0);
}
