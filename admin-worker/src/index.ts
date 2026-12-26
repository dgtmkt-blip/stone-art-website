/**
 * Admin console at https://admin.panelart.in.
 *
 * Phase 1 (live): Lead Center — leads, inquiries, download_requests.
 * Phase 2 (this file): Product manager + media library.
 */

import { neon } from "@neondatabase/serverless";
import {
  clearSessionCookie,
  issueSession,
  verifyPassword,
  verifySession,
} from "./auth";
import { SPA_HTML } from "./ui";

interface Env {
  DATABASE_URL: string;
  ADMIN_PASSWORD_HASH: string;
  SESSION_SECRET: string;
  // R2 bucket for media. When R2 isn't enabled yet on the Cloudflare account
  // this is undefined — the upload routes return 503 with a helpful message
  // and media list still works against the local-URL rows that were seeded.
  MEDIA?: R2Bucket;
  // Cloudflare Workers Builds / GitHub Actions deploy hook. When unset,
  // /api/publish returns 503 and the admin UI shows a helpful nudge.
  DEPLOY_HOOK_URL?: string;
  // Anthropic API key for the "Research SEO" button. Unset → /api/research/seo
  // returns 503 so the UI can prompt for setup.
  ANTHROPIC_API_KEY?: string;
}

type LeadTable = "leads" | "inquiries" | "download_requests";
const ALLOWED_LEAD_STATUSES = new Set(["new", "read", "responded", "archived"]);

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      return await route(request, env);
    } catch (err) {
      console.error("Admin worker error:", err);
      return jsonErr(500, "internal_error");
    }
  },
};

async function route(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  // ── Public ──
  if (path === "/api/login" && method === "POST") return handleLogin(request, env);

  // ── Auth-gated API ──
  if (path.startsWith("/api/")) {
    const session = await verifySession(request, env.SESSION_SECRET);
    if (!session) return jsonErr(401, "unauthorized");

    if (path === "/api/logout" && method === "POST") return handleLogout();
    if (path === "/api/me" && method === "GET") return jsonOk({ user: session.u });
    if (path === "/api/stats" && method === "GET") return getStats(env);
    if (path === "/api/publish" && method === "POST") return handlePublish(env);
    if (path === "/api/research/seo" && method === "POST") return handleResearchSeo(request, env);

    // Pages
    if (path === "/api/pages" && method === "GET") return listPages(env);
    const pageMatch = /^\/api\/pages\/(_?[a-z0-9-]+)$/.exec(path);
    if (pageMatch) {
      const slug = pageMatch[1];
      if (method === "GET") return getPage(env, slug);
      if (method === "PATCH") return updatePage(request, env, slug);
    }

    // Global settings (key/value jsonb)
    const settingMatch = /^\/api\/settings\/([a-z_]+)$/.exec(path);
    if (settingMatch) {
      const key = settingMatch[1];
      if (method === "GET") return getSetting(env, key);
      if (method === "PUT") return putSetting(request, env, key);
    }

    // Redirects
    if (path === "/api/redirects" && method === "GET")  return listRedirects(env);
    if (path === "/api/redirects" && method === "POST") return createRedirect(request, env);
    const redirectIdMatch = /^\/api\/redirects\/([0-9a-f-]{36})$/.exec(path);
    if (redirectIdMatch && method === "DELETE") return deleteRedirect(env, redirectIdMatch[1]);

    // Sitemap stats (counts what /sitemap.xml on the main site would include)
    if (path === "/api/sitemap/stats" && method === "GET") return getSitemapStats(env);

    // Product attributes (shape, size, feature, edge, colour_family, finish, backing)
    if (path === "/api/attributes" && method === "GET")  return listAttributes(env, url);
    if (path === "/api/attributes" && method === "POST") return createAttribute(request, env);
    const attributeRow = /^\/api\/attributes\/([0-9a-f-]{36})$/.exec(path);
    if (attributeRow) {
      const id = attributeRow[1];
      if (method === "PATCH")  return updateAttribute(request, env, id);
      if (method === "DELETE") return deleteAttribute(env, id);
    }

    // Lead center (phase 1)
    const leadList = /^\/api\/(leads|inquiries|download-requests)$/.exec(path);
    if (leadList && method === "GET") return listLeads(env, apiToLeadTable(leadList[1]), url);

    const leadRow = /^\/api\/(leads|inquiries|download-requests)\/([a-f0-9-]{36})$/.exec(path);
    if (leadRow) {
      const table = apiToLeadTable(leadRow[1]);
      const id = leadRow[2];
      if (method === "GET") return getLeadRow(env, table, id);
      if (method === "PATCH") return patchLead(request, env, table, id);
      if (method === "DELETE") return archiveLead(env, table, id);
    }
    if (path === "/api/export.csv" && method === "GET") return exportCsv(env, url);

    // Products (phase 2)
    if (path === "/api/products" && method === "GET")  return listProducts(env, url);
    if (path === "/api/products" && method === "POST") return createProduct(request, env);
    const productRow = /^\/api\/products\/([a-f0-9-]{36})$/.exec(path);
    if (productRow) {
      const id = productRow[1];
      if (method === "GET") return getProduct(env, id);
      if (method === "PATCH") return updateProduct(request, env, id);
      if (method === "DELETE") return archiveProduct(env, id);
    }
    const productImages = /^\/api\/products\/([a-f0-9-]{36})\/images$/.exec(path);
    if (productImages && method === "PUT") return setProductImages(request, env, productImages[1]);

    // Downloads (catalogue + certification PDFs — rendered on /catalogue
    // and /certification). Files themselves live under /public on disk;
    // this just manages the metadata the frontend lists.
    if (path === "/api/downloads" && method === "GET")  return listDownloads(env, url);
    if (path === "/api/downloads" && method === "POST") return createDownload(request, env);
    if (path === "/api/downloads/reorder" && method === "POST") return reorderDownloads(request, env);
    const downloadRow = /^\/api\/downloads\/([a-f0-9-]{36})$/.exec(path);
    if (downloadRow) {
      const id = downloadRow[1];
      if (method === "PATCH")  return updateDownload(request, env, id);
      if (method === "DELETE") return deleteDownload(env, id);
    }

    // Projects (phase 12)
    if (path === "/api/projects" && method === "GET")  return listProjectsAdmin(env, url);
    if (path === "/api/projects" && method === "POST") return createProjectAdmin(request, env);
    const projectRow = /^\/api\/projects\/([a-f0-9-]{36})$/.exec(path);
    if (projectRow) {
      const id = projectRow[1];
      if (method === "GET")    return getProjectAdmin(env, id);
      if (method === "PATCH")  return updateProjectAdmin(request, env, id);
      if (method === "DELETE") return archiveProjectAdmin(env, id);
    }
    const projectGallery = /^\/api\/projects\/([a-f0-9-]{36})\/gallery$/.exec(path);
    if (projectGallery && method === "PUT") return setProjectGallery(request, env, projectGallery[1]);

    // Blog posts (phase 12)
    if (path === "/api/posts" && method === "GET")  return listPostsAdmin(env, url);
    if (path === "/api/posts" && method === "POST") return createPostAdmin(request, env);
    const postRow = /^\/api\/posts\/([a-f0-9-]{36})$/.exec(path);
    if (postRow) {
      const id = postRow[1];
      if (method === "GET")    return getPostAdmin(env, id);
      if (method === "PATCH")  return updatePostAdmin(request, env, id);
      if (method === "DELETE") return archivePostAdmin(env, id);
    }

    // Media (phase 2)
    if (path === "/api/media" && method === "GET")  return listMedia(env, url);
    if (path === "/api/media" && method === "POST") return uploadMedia(request, env);
    const mediaRow = /^\/api\/media\/([a-f0-9-]{36})$/.exec(path);
    if (mediaRow) {
      const id = mediaRow[1];
      if (method === "PATCH")  return patchMedia(request, env, id);
      if (method === "DELETE") return deleteMedia(env, id);
    }

    return jsonErr(404, "not_found");
  }

  // Non-API paths → SPA shell
  return new Response(SPA_HTML, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "same-origin",
    },
  });
}

// ────────────────────────────────────────────────────────────────
// Auth
// ────────────────────────────────────────────────────────────────

async function handleLogin(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!password) return jsonErr(400, "password_required");
  if (!env.ADMIN_PASSWORD_HASH) return jsonErr(500, "server_misconfigured");
  const ok = await verifyPassword(password, env.ADMIN_PASSWORD_HASH);
  if (!ok) return jsonErr(401, "invalid_password");
  const { cookie, expiresAt } = await issueSession("admin", env.SESSION_SECRET);
  return new Response(JSON.stringify({ ok: true, expiresAt }), {
    status: 200,
    headers: { "Content-Type": "application/json", "Set-Cookie": cookie },
  });
}

function handleLogout(): Response {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json", "Set-Cookie": clearSessionCookie() },
  });
}

// ────────────────────────────────────────────────────────────────
// Publish → kick off a public-site redeploy
// ────────────────────────────────────────────────────────────────

// ────────────────────────────────────────────────────────────────
// Pages (home, about, contact, exporter, manufacturer, price)
// ────────────────────────────────────────────────────────────────

async function listPages(env: Env): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const rows = await sql`SELECT slug, title, meta_title, meta_description, updated_at FROM pages ORDER BY slug`;
  return jsonOk({ rows });
}

async function getPage(env: Env, slug: string): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const rows = await sql`SELECT slug, title, meta_title, meta_description, sections, updated_at FROM pages WHERE slug = ${slug}`;
  if (!rows.length) return jsonErr(404, "not_found");
  return jsonOk({ row: rows[0] });
}

async function updatePage(request: Request, env: Env, slug: string): Promise<Response> {
  const body = await readJson(request);
  if (!body) return jsonErr(400, "invalid_json");
  const title = s(body.title);
  const metaTitle = capAt(s(body.meta_title) || s((body as { metaTitle?: unknown }).metaTitle), 70);
  const metaDescription = capAt(s(body.meta_description) || s((body as { metaDescription?: unknown }).metaDescription), 320);
  const sections = body.sections && typeof body.sections === "object" && !Array.isArray(body.sections) ? body.sections : {};
  const sql = neon(env.DATABASE_URL);
  const rows = await sql`
    UPDATE pages SET
      title            = COALESCE(${title}, title),
      meta_title       = ${metaTitle},
      meta_description = ${metaDescription},
      sections         = ${sections}::jsonb,
      updated_at       = now()
    WHERE slug = ${slug}
    RETURNING slug, title, meta_title, meta_description, sections, updated_at
  `;
  if (!rows.length) return jsonErr(404, "not_found");
  return jsonOk({ row: rows[0] });
}

// ────────────────────────────────────────────────────────────────
// Global settings (jsonb bag per key)
// ────────────────────────────────────────────────────────────────

async function getSetting(env: Env, key: string): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const rows = await sql`SELECT value, updated_at FROM settings WHERE key = ${key}`;
  if (!rows.length) return jsonOk({ value: {}, updated_at: null });
  return jsonOk({ value: rows[0].value, updated_at: rows[0].updated_at });
}

async function putSetting(request: Request, env: Env, key: string): Promise<Response> {
  const body = await readJson(request);
  if (!body) return jsonErr(400, "invalid_json");
  const value = body.value && typeof body.value === "object" ? body.value : body;
  const sql = neon(env.DATABASE_URL);
  await sql`
    INSERT INTO settings (key, value, updated_at) VALUES (${key}, ${value}::jsonb, now())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
  `;
  return jsonOk({ key });
}

// ────────────────────────────────────────────────────────────────
// Redirects (301/302 map)
// ────────────────────────────────────────────────────────────────

async function listRedirects(env: Env): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const rows = await sql`SELECT id, source_path, target_path, status_code, note, hit_count, created_at FROM redirects ORDER BY created_at DESC`;
  return jsonOk({ rows });
}

async function createRedirect(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  if (!body) return jsonErr(400, "invalid_json");
  const sourcePath = normalizeRedirectPath(s(body.source_path) || s((body as { sourcePath?: unknown }).sourcePath));
  const targetPath = s(body.target_path) || s((body as { targetPath?: unknown }).targetPath);
  const statusCode = Number(body.status_code ?? (body as { statusCode?: unknown }).statusCode ?? 301);
  const note = s(body.note);
  if (!sourcePath || !targetPath) return jsonErr(400, "source_and_target_required");
  if (sourcePath === targetPath) return jsonErr(400, "source_and_target_identical");
  if (![301, 302, 307, 308].includes(statusCode)) return jsonErr(400, "invalid_status_code");
  const sql = neon(env.DATABASE_URL);
  const dup = await sql`SELECT id FROM redirects WHERE source_path = ${sourcePath}`;
  if (dup.length) return jsonErr(409, "source_already_redirected");
  const [row] = await sql`
    INSERT INTO redirects (source_path, target_path, status_code, note)
    VALUES (${sourcePath}, ${targetPath}, ${statusCode}, ${note})
    RETURNING id, source_path, target_path, status_code, note, hit_count, created_at
  `;
  return jsonOk({ row });
}

async function deleteRedirect(env: Env, id: string): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const rows = await sql`DELETE FROM redirects WHERE id = ${id} RETURNING id`;
  if (!rows.length) return jsonErr(404, "not_found");
  return jsonOk({ id });
}

function normalizeRedirectPath(p: string | null): string | null {
  if (!p) return null;
  let v = p.trim();
  if (!v) return null;
  if (!v.startsWith("/")) v = "/" + v;
  return v.replace(/\/+$/, "") || "/";
}

// ────────────────────────────────────────────────────────────────
// Sitemap stats (reflects what the live /sitemap.xml serves)
// ────────────────────────────────────────────────────────────────

async function getSitemapStats(env: Env): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const [[p], [pg]] = await Promise.all([
    sql`SELECT COUNT(*)::int AS n FROM products WHERE archived_at IS NULL`,
    sql`SELECT COUNT(*)::int AS n FROM pages`,
  ]);
  const categoryCount = 2; // natural-stone, poly-stone
  const total = (p?.n || 0) + (pg?.n || 0) + categoryCount + 1 /* home */;
  return jsonOk({
    products: p?.n || 0,
    pages: pg?.n || 0,
    categories: categoryCount,
    total,
  });
}

// ────────────────────────────────────────────────────────────────
// Product attributes (shape / size / feature / edge / colour_family / finish / backing)
// Single table drives every attribute kind. Product edit form pulls
// its dropdowns from here, so adding a new size in admin instantly
// shows up as an option on every product's size picker.
// ────────────────────────────────────────────────────────────────

// Kinds that correspond to a real column on `products` AND appear on the
// live product page / catalogue. 'category' is special — it drives the URL
// /products/{slug} and the top filter chips on /products.
const ATTRIBUTE_KINDS = new Set([
  "category",
  "colour_family", "finish", "size", "backing", "feature", "thickness",
]);

function slugify(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

async function listAttributes(env: Env, url: URL): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const kind = url.searchParams.get("kind");
  const rows = kind
    ? await sql`SELECT * FROM product_attributes WHERE kind = ${kind} ORDER BY sort_order, label`
    : await sql`SELECT * FROM product_attributes ORDER BY kind, sort_order, label`;
  return jsonOk({ rows });
}

async function createAttribute(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  const kind = typeof body?.kind === "string" ? body.kind : "";
  const label = typeof body?.label === "string" ? body.label.trim() : "";
  if (!ATTRIBUTE_KINDS.has(kind)) return jsonErr(400, "invalid_kind");
  if (!label) return jsonErr(400, "label_required");
  const slug = typeof body?.slug === "string" && body.slug ? slugify(body.slug) : slugify(label);
  const sort_order = typeof body?.sort_order === "number" ? body.sort_order : 0;
  const sql = neon(env.DATABASE_URL);
  try {
    const [row] = await sql`
      INSERT INTO product_attributes (kind, slug, label, sort_order)
      VALUES (${kind}, ${slug}, ${label}, ${sort_order})
      RETURNING *
    `;
    return jsonOk({ row });
  } catch (e: any) {
    if (String(e?.message || "").includes("duplicate")) return jsonErr(409, "already_exists");
    throw e;
  }
}

async function updateAttribute(request: Request, env: Env, id: string): Promise<Response> {
  const body = await readJson(request);
  const sql = neon(env.DATABASE_URL);
  const [row] = await sql`
    UPDATE product_attributes SET
      label = COALESCE(${body?.label ?? null}, label),
      slug = COALESCE(${body?.slug ? slugify(body.slug) : null}, slug),
      sort_order = COALESCE(${typeof body?.sort_order === "number" ? body.sort_order : null}, sort_order),
      active = COALESCE(${typeof body?.active === "boolean" ? body.active : null}, active),
      updated_at = now()
    WHERE id = ${id}
    RETURNING *
  `;
  if (!row) return jsonErr(404, "not_found");
  return jsonOk({ row });
}

async function deleteAttribute(env: Env, id: string): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  await sql`DELETE FROM product_attributes WHERE id = ${id}`;
  return jsonOk({ ok: true });
}

// ────────────────────────────────────────────────────────────────
// Downloads (catalogue + certification PDFs)
// ────────────────────────────────────────────────────────────────

const DOWNLOAD_GROUPS = new Set(["catalogue", "certification"]);

async function listDownloads(env: Env, url: URL): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const group = url.searchParams.get("group");
  const rows = group
    ? await sql`SELECT * FROM downloads WHERE group_key = ${group} AND archived_at IS NULL ORDER BY sort_order, label`
    : await sql`SELECT * FROM downloads WHERE archived_at IS NULL ORDER BY group_key, sort_order, label`;
  return jsonOk({ rows });
}

async function createDownload(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  const group_key = typeof body?.group_key === "string" ? body.group_key : "";
  const label = typeof body?.label === "string" ? body.label.trim() : "";
  const file_url = typeof body?.file_url === "string" ? body.file_url.trim() : "";
  if (!DOWNLOAD_GROUPS.has(group_key)) return jsonErr(400, "invalid_group");
  if (!label) return jsonErr(400, "label_required");
  if (!file_url) return jsonErr(400, "file_url_required");
  const slug = typeof body?.slug === "string" && body.slug ? slugify(body.slug) : slugify(label);
  const description = typeof body?.description === "string" ? body.description : "";
  const thumb_url = typeof body?.thumb_url === "string" ? body.thumb_url.trim() : "";
  const size_label = typeof body?.size_label === "string" ? body.size_label.trim() : "";
  const sort_order = typeof body?.sort_order === "number" ? body.sort_order : 999;
  const sql = neon(env.DATABASE_URL);
  try {
    const [row] = await sql`
      INSERT INTO downloads (group_key, slug, label, description, file_url, thumb_url, size_label, sort_order)
      VALUES (${group_key}, ${slug}, ${label}, ${description}, ${file_url}, ${thumb_url}, ${size_label}, ${sort_order})
      RETURNING *
    `;
    return jsonOk({ row });
  } catch (e: any) {
    if (String(e?.message || "").includes("duplicate")) return jsonErr(409, "already_exists");
    throw e;
  }
}

async function updateDownload(request: Request, env: Env, id: string): Promise<Response> {
  const body = await readJson(request);
  const sql = neon(env.DATABASE_URL);
  const [row] = await sql`
    UPDATE downloads SET
      label       = COALESCE(${typeof body?.label       === "string" ? body.label.trim()       : null}, label),
      slug        = COALESCE(${typeof body?.slug        === "string" && body.slug ? slugify(body.slug) : null}, slug),
      description = COALESCE(${typeof body?.description === "string" ? body.description        : null}, description),
      file_url    = COALESCE(${typeof body?.file_url    === "string" ? body.file_url.trim()    : null}, file_url),
      thumb_url   = COALESCE(${typeof body?.thumb_url   === "string" ? body.thumb_url.trim()   : null}, thumb_url),
      size_label  = COALESCE(${typeof body?.size_label  === "string" ? body.size_label.trim()  : null}, size_label),
      sort_order  = COALESCE(${typeof body?.sort_order  === "number" ? body.sort_order         : null}, sort_order),
      updated_at  = now()
    WHERE id = ${id} AND archived_at IS NULL
    RETURNING *
  `;
  if (!row) return jsonErr(404, "not_found");
  return jsonOk({ row });
}

async function deleteDownload(env: Env, id: string): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  await sql`UPDATE downloads SET archived_at = now() WHERE id = ${id}`;
  return jsonOk({ ok: true });
}

async function reorderDownloads(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  const ids = Array.isArray(body?.ids) ? body.ids.filter((i: unknown) => typeof i === "string") : [];
  if (!ids.length) return jsonErr(400, "ids_required");
  const sql = neon(env.DATABASE_URL);
  // Persist new order by rewriting sort_order in 10-step increments.
  await Promise.all(
    ids.map((id: string, idx: number) =>
      sql`UPDATE downloads SET sort_order = ${(idx + 1) * 10}, updated_at = now() WHERE id = ${id}`
    )
  );
  return jsonOk({ ok: true });
}

// ────────────────────────────────────────────────────────────────
// Research SEO → ask Claude for meta title / description / keywords
// ────────────────────────────────────────────────────────────────

async function handleResearchSeo(request: Request, env: Env): Promise<Response> {
  if (!env.ANTHROPIC_API_KEY) return jsonErr(503, "anthropic_key_not_configured");

  const body = await readJson(request);
  if (!body) return jsonErr(400, "invalid_json");

  const name       = s(body.name) || "";
  const category   = s(body.category) || "";
  const typeLabel  = s(body.type_label) || s((body as { typeLabel?: unknown }).typeLabel) || "";
  const collection = s(body.collection) || "";
  const colour     = s(body.colour_family) || s((body as { colourFamily?: unknown }).colourFamily) || "";
  const finish     = s(body.finish) || "";
  const shortDesc  = s(body.short_description) || s((body as { shortDescription?: unknown }).shortDescription) || "";
  const desc       = s(body.description) || "";
  const sheets     = arr(body.sheet_sizes || (body as { sheetSizes?: unknown }).sheetSizes);
  const features   = arr(body.features);
  if (!name) return jsonErr(400, "product_name_required");

  const categoryWord = category === "poly-stone" ? "poly stone veneer" : "natural stone veneer";
  const prompt = `You are the in-house SEO lead for Panelart Decor (brand name "Stoneart"), a Kolkata-based Indian exporter of flexible stone veneer sheets. The site is https://panelart.in. You optimise product pages for Google India and global B2B buyers (architects, importers, hotel groups, distributors). Target search intent is high-value commercial: "stone veneer", "natural stone veneer", "flexible stone veneer", "stone veneer exporter India", and buyer-specific colour/collection queries.

Draft on-page SEO metadata for the product below. Follow these rules exactly:
- meta_title: 50-60 characters. Front-load the product name + "Stone Veneer". End with " | Stoneart" or " | Stoneart India". Natural, not keyword-stuffed.
- meta_description: 150-160 characters. Include the focus keyword, one concrete spec (size / thickness / backing / colour), and a soft CTA (request a sample / download datasheet / order sheet). Written for a human buyer.
- focus_keyword: the single highest-intent commercial keyword this page should rank for. Lowercase. 2-4 words.
- meta_keywords: 8-12 commercial keywords a buyer in India, US, UAE, UK or SEA might type. Mix brand + product + variant + buyer-intent ("stone veneer supplier", "stone veneer price", etc). Lowercase, no duplicates, no ampersands.
- og_title: short social-share title, 40-70 chars, punchier than meta_title. Can drop the brand.
- og_description: 90-180 chars, written for LinkedIn / WhatsApp / X share cards.

Return STRICT JSON only, no prose, no markdown fence:
{"meta_title":"...","meta_description":"...","focus_keyword":"...","meta_keywords":["...","..."],"og_title":"...","og_description":"..."}

Product:
- Name: ${name}
- Category: ${categoryWord}${collection ? " (" + collection + ")" : ""}
- Type label: ${typeLabel || "n/a"}
- Colour family: ${colour || "n/a"}
- Finish: ${finish || "n/a"}
- Sheet sizes: ${sheets.join("; ") || "n/a"}
- Features: ${features.join("; ") || "n/a"}
- Existing short description: ${shortDesc || "n/a"}
- Existing long description: ${desc.slice(0, 600) || "n/a"}`;

  let json: Record<string, unknown>;
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-5-5",
        max_tokens: 1024,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!r.ok) {
      const t = await r.text();
      console.error("Anthropic error:", r.status, t.slice(0, 500));
      return jsonErr(502, r.status === 401 ? "anthropic_key_invalid" : "anthropic_api_failed");
    }
    const data = (await r.json()) as { content?: Array<{ text?: string }> };
    const text = data?.content?.[0]?.text?.trim() || "";
    const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first === -1 || last === -1) throw new Error("no_json_in_response");
    json = JSON.parse(cleaned.slice(first, last + 1));
  } catch (err) {
    console.error("research_seo_parse:", (err as Error).message);
    return jsonErr(502, "anthropic_parse_failed");
  }

  return jsonOk({
    meta_title:       capAt(stringOrNull(json.meta_title), 70),
    meta_description: capAt(stringOrNull(json.meta_description), 320),
    focus_keyword:    stringOrNull(json.focus_keyword),
    meta_keywords:    arr(json.meta_keywords),
    og_title:         capAt(stringOrNull(json.og_title), 95),
    og_description:   capAt(stringOrNull(json.og_description), 200),
  });
}

function stringOrNull(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

async function handlePublish(env: Env): Promise<Response> {
  // Pull the current deploy hook URL from the existing settings table
  // (jsonb value, e.g. { url: "https://api.cloudflare.com/..." }). Falls
  // back to the DEPLOY_HOOK_URL env secret for backwards compatibility.
  const sql = neon(env.DATABASE_URL);
  const rows = (await sql`SELECT value FROM settings WHERE key = 'deploy_hook_url'`) as { value: { url?: string } | null }[];
  const url = rows[0]?.value?.url || env.DEPLOY_HOOK_URL || "";
  if (!url) return jsonErr(503, "deploy_hook_not_configured");
  const r = await fetch(url, { method: "POST" });
  if (!r.ok) {
    console.error("Deploy hook failed:", r.status, await r.text());
    return jsonErr(502, "deploy_hook_failed");
  }
  return jsonOk({ triggered: true });
}

// ────────────────────────────────────────────────────────────────
// Stats
// ────────────────────────────────────────────────────────────────

async function getStats(env: Env): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const [leadRows, productStats, mediaStats] = await Promise.all([
    sql`
      SELECT 'leads' AS tbl,
             COUNT(*) FILTER (WHERE status = 'new')      AS new_count,
             COUNT(*) FILTER (WHERE archived_at IS NULL) AS active
      FROM leads
      UNION ALL
      SELECT 'inquiries',
             COUNT(*) FILTER (WHERE status = 'new'),
             COUNT(*) FILTER (WHERE archived_at IS NULL)
      FROM inquiries
      UNION ALL
      SELECT 'download_requests',
             COUNT(*) FILTER (WHERE status = 'new'),
             COUNT(*) FILTER (WHERE archived_at IS NULL)
      FROM download_requests
    `,
    sql`SELECT COUNT(*) FILTER (WHERE archived_at IS NULL) AS products FROM products`,
    sql`SELECT COUNT(*) AS media FROM media`,
  ]);
  return jsonOk({
    tables: leadRows,
    products: Number(productStats[0]?.products ?? 0),
    media: Number(mediaStats[0]?.media ?? 0),
  });
}

// ────────────────────────────────────────────────────────────────
// Lead Center (phase 1 — unchanged)
// ────────────────────────────────────────────────────────────────

async function listLeads(env: Env, table: LeadTable, url: URL): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const status = url.searchParams.get("status");
  const search = url.searchParams.get("q");
  const includeArchived = url.searchParams.get("includeArchived") === "1";
  const limit = clampInt(url.searchParams.get("limit"), 1, 200, 50);
  const offset = clampInt(url.searchParams.get("offset"), 0, 10_000, 0);

  const statusValid = status && ALLOWED_LEAD_STATUSES.has(status) ? status : null;
  const searchPattern = search ? `%${search.replace(/[%_]/g, (c) => "\\" + c)}%` : null;

  const rows = await (async () => {
    if (table === "leads") {
      return sql`
        SELECT id, created_at, name, email, phone, company, city, country,
               subject, message, source, status, admin_notes, archived_at
        FROM leads
        WHERE (${includeArchived}::boolean OR archived_at IS NULL)
          AND (${statusValid}::text IS NULL OR status = ${statusValid})
          AND (${searchPattern}::text IS NULL OR
               name    ILIKE ${searchPattern} OR email   ILIKE ${searchPattern} OR
               phone   ILIKE ${searchPattern} OR company ILIKE ${searchPattern} OR
               message ILIKE ${searchPattern} OR subject ILIKE ${searchPattern})
        ORDER BY created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `;
    }
    if (table === "inquiries") {
      return sql`
        SELECT id, created_at, name, email, phone, company,
               message, source, status, admin_notes, archived_at
        FROM inquiries
        WHERE (${includeArchived}::boolean OR archived_at IS NULL)
          AND (${statusValid}::text IS NULL OR status = ${statusValid})
          AND (${searchPattern}::text IS NULL OR
               name    ILIKE ${searchPattern} OR email   ILIKE ${searchPattern} OR
               phone   ILIKE ${searchPattern} OR company ILIKE ${searchPattern} OR
               message ILIKE ${searchPattern})
        ORDER BY created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `;
    }
    return sql`
      SELECT id, created_at, name, email, phone, company,
             file_slug, file_label, source, status, admin_notes, archived_at
      FROM download_requests
      WHERE (${includeArchived}::boolean OR archived_at IS NULL)
        AND (${statusValid}::text IS NULL OR status = ${statusValid})
        AND (${searchPattern}::text IS NULL OR
             name       ILIKE ${searchPattern} OR email ILIKE ${searchPattern} OR
             phone      ILIKE ${searchPattern} OR company ILIKE ${searchPattern} OR
             file_label ILIKE ${searchPattern})
      ORDER BY created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
  })();

  return jsonOk({ rows, limit, offset });
}

async function getLeadRow(env: Env, table: LeadTable, id: string): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const rows = await (async () => {
    if (table === "leads")     return sql`SELECT * FROM leads             WHERE id = ${id}`;
    if (table === "inquiries") return sql`SELECT * FROM inquiries         WHERE id = ${id}`;
    return                            sql`SELECT * FROM download_requests WHERE id = ${id}`;
  })();
  if (!rows.length) return jsonErr(404, "not_found");
  return jsonOk({ row: rows[0] });
}

async function patchLead(
  request: Request,
  env: Env,
  table: LeadTable,
  id: string
): Promise<Response> {
  const body = await readJson(request);
  if (!body) return jsonErr(400, "invalid_json");
  const nextStatus =
    typeof body.status === "string" && ALLOWED_LEAD_STATUSES.has(body.status) ? body.status : null;
  const nextNotes =
    typeof body.admin_notes === "string" ? body.admin_notes.slice(0, 5000) : null;
  if (nextStatus === null && nextNotes === null) return jsonErr(400, "nothing_to_update");

  const sql = neon(env.DATABASE_URL);
  const unarchiveWhenReopening = nextStatus && nextStatus !== "archived";
  const rows = await (async () => {
    if (table === "leads") {
      return sql`
        UPDATE leads SET
          status      = COALESCE(${nextStatus}::text, status),
          admin_notes = COALESCE(${nextNotes}::text,  admin_notes),
          archived_at = CASE
            WHEN ${nextStatus}::text = 'archived'            THEN now()
            WHEN ${unarchiveWhenReopening}::boolean          THEN NULL
            ELSE archived_at
          END
        WHERE id = ${id}
        RETURNING id, status, admin_notes, archived_at
      `;
    }
    if (table === "inquiries") {
      return sql`
        UPDATE inquiries SET
          status      = COALESCE(${nextStatus}::text, status),
          admin_notes = COALESCE(${nextNotes}::text,  admin_notes),
          archived_at = CASE
            WHEN ${nextStatus}::text = 'archived'   THEN now()
            WHEN ${unarchiveWhenReopening}::boolean THEN NULL
            ELSE archived_at
          END
        WHERE id = ${id}
        RETURNING id, status, admin_notes, archived_at
      `;
    }
    return sql`
      UPDATE download_requests SET
        status      = COALESCE(${nextStatus}::text, status),
        admin_notes = COALESCE(${nextNotes}::text,  admin_notes),
        archived_at = CASE
          WHEN ${nextStatus}::text = 'archived'   THEN now()
          WHEN ${unarchiveWhenReopening}::boolean THEN NULL
          ELSE archived_at
        END
      WHERE id = ${id}
      RETURNING id, status, admin_notes, archived_at
    `;
  })();
  if (!rows.length) return jsonErr(404, "not_found");
  return jsonOk({ row: rows[0] });
}

async function archiveLead(env: Env, table: LeadTable, id: string): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const rows = await (async () => {
    if (table === "leads") {
      return sql`UPDATE leads             SET status = 'archived', archived_at = now() WHERE id = ${id} RETURNING id`;
    }
    if (table === "inquiries") {
      return sql`UPDATE inquiries         SET status = 'archived', archived_at = now() WHERE id = ${id} RETURNING id`;
    }
    return   sql`UPDATE download_requests SET status = 'archived', archived_at = now() WHERE id = ${id} RETURNING id`;
  })();
  if (!rows.length) return jsonErr(404, "not_found");
  return jsonOk({ id: rows[0].id });
}

// ────────────────────────────────────────────────────────────────
// Products (phase 2)
// ────────────────────────────────────────────────────────────────

async function listProducts(env: Env, url: URL): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const category = url.searchParams.get("category");
  const search = url.searchParams.get("q");
  const includeArchived = url.searchParams.get("includeArchived") === "1";
  const searchPattern = search ? `%${search.replace(/[%_]/g, (c) => "\\" + c)}%` : null;

  const rows = await sql`
    SELECT
      p.id, p.slug, p.code, p.category, p.name, p.collection, p.colour_family,
      p.finish, p.type_label, p.short_description, p.featured, p.sort_order,
      p.archived_at, p.updated_at,
      (
        SELECT m.url FROM product_images pi JOIN media m ON m.id = pi.media_id
        WHERE pi.product_id = p.id AND pi.role = 'thumb'
        LIMIT 1
      ) AS thumb_url,
      (
        SELECT m.url FROM product_images pi JOIN media m ON m.id = pi.media_id
        WHERE pi.product_id = p.id AND pi.role = 'primary'
        LIMIT 1
      ) AS primary_url
    FROM products p
    WHERE (${includeArchived}::boolean OR p.archived_at IS NULL)
      AND (${category}::text IS NULL OR p.category = ${category})
      AND (${searchPattern}::text IS NULL OR
           p.name       ILIKE ${searchPattern} OR
           p.code       ILIKE ${searchPattern} OR
           p.collection ILIKE ${searchPattern} OR
           p.colour_family ILIKE ${searchPattern})
    ORDER BY p.sort_order ASC, p.name ASC
  `;
  return jsonOk({ rows });
}

async function getProduct(env: Env, id: string): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const products = await sql`SELECT * FROM products WHERE id = ${id}`;
  if (!products.length) return jsonErr(404, "not_found");
  const images = await sql`
    SELECT pi.role, pi.sort_order, m.id AS media_id, m.url, m.alt, m.width, m.height
    FROM product_images pi JOIN media m ON m.id = pi.media_id
    WHERE pi.product_id = ${id}
    ORDER BY pi.role, pi.sort_order
  `;
  return jsonOk({ row: products[0], images });
}

async function createProduct(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  if (!body) return jsonErr(400, "invalid_json");
  const draft = coerceProductDraft(body);
  if (!draft.ok) return jsonErr(400, draft.error);

  const sql = neon(env.DATABASE_URL);
  const dup = await sql`SELECT id FROM products WHERE category = ${draft.v.category} AND slug = ${draft.v.slug}`;
  if (dup.length) return jsonErr(409, "slug_in_use");

  const [row] = await sql`
    INSERT INTO products (
      slug, code, category, name, collection, colour_family, finish, type_label,
      short_description, description,
      sheet_sizes, thickness, weight, backing,
      features, applications, featured, sort_order,
      meta_title, meta_description, focus_keyword, meta_keywords, og_title, og_description
    ) VALUES (
      ${draft.v.slug}, ${draft.v.code}, ${draft.v.category}, ${draft.v.name},
      ${draft.v.collection}, ${draft.v.colour_family}, ${draft.v.finish}, ${draft.v.type_label},
      ${draft.v.short_description}, ${draft.v.description},
      ${draft.v.sheet_sizes}, ${draft.v.thickness}, ${draft.v.weight}, ${draft.v.backing},
      ${draft.v.features}, ${draft.v.applications}, ${draft.v.featured}, ${draft.v.sort_order},
      ${draft.v.meta_title}, ${draft.v.meta_description}, ${draft.v.focus_keyword},
      ${draft.v.meta_keywords}, ${draft.v.og_title}, ${draft.v.og_description}
    )
    RETURNING id
  `;
  return jsonOk({ id: row.id });
}

async function updateProduct(request: Request, env: Env, id: string): Promise<Response> {
  const body = await readJson(request);
  if (!body) return jsonErr(400, "invalid_json");
  const draft = coerceProductDraft(body);
  if (!draft.ok) return jsonErr(400, draft.error);

  const sql = neon(env.DATABASE_URL);
  const rows = await sql`
    UPDATE products SET
      slug              = ${draft.v.slug},
      code              = ${draft.v.code},
      category          = ${draft.v.category},
      name              = ${draft.v.name},
      collection        = ${draft.v.collection},
      colour_family     = ${draft.v.colour_family},
      finish            = ${draft.v.finish},
      type_label        = ${draft.v.type_label},
      short_description = ${draft.v.short_description},
      description       = ${draft.v.description},
      sheet_sizes       = ${draft.v.sheet_sizes},
      thickness         = ${draft.v.thickness},
      weight            = ${draft.v.weight},
      backing           = ${draft.v.backing},
      features          = ${draft.v.features},
      applications      = ${draft.v.applications},
      featured          = ${draft.v.featured},
      sort_order        = ${draft.v.sort_order},
      meta_title        = ${draft.v.meta_title},
      meta_description  = ${draft.v.meta_description},
      focus_keyword     = ${draft.v.focus_keyword},
      meta_keywords     = ${draft.v.meta_keywords},
      og_title          = ${draft.v.og_title},
      og_description    = ${draft.v.og_description},
      updated_at        = now()
    WHERE id = ${id}
    RETURNING id
  `;
  if (!rows.length) return jsonErr(404, "not_found");
  return jsonOk({ id });
}

async function archiveProduct(env: Env, id: string): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const rows = await sql`
    UPDATE products SET archived_at = now(), updated_at = now()
    WHERE id = ${id} RETURNING id
  `;
  if (!rows.length) return jsonErr(404, "not_found");
  return jsonOk({ id });
}

async function setProductImages(request: Request, env: Env, productId: string): Promise<Response> {
  const body = await readJson(request);
  if (!body || !Array.isArray(body.images)) return jsonErr(400, "images_array_required");

  const sql = neon(env.DATABASE_URL);
  const existing = await sql`SELECT id FROM products WHERE id = ${productId}`;
  if (!existing.length) return jsonErr(404, "not_found");

  await sql`DELETE FROM product_images WHERE product_id = ${productId}`;
  for (const entry of body.images as Array<{ media_id?: string; role?: string; sort_order?: number }>) {
    if (!entry.media_id || !entry.role) continue;
    if (!["primary", "thumb", "detail", "detail-thumb", "gallery"].includes(entry.role)) continue;
    await sql`
      INSERT INTO product_images (product_id, media_id, role, sort_order)
      VALUES (${productId}, ${entry.media_id}, ${entry.role}, ${Number(entry.sort_order ?? 0)})
      ON CONFLICT DO NOTHING
    `;
  }
  await sql`UPDATE products SET updated_at = now() WHERE id = ${productId}`;
  return jsonOk({ id: productId });
}

// ────────────────────────────────────────────────────────────────
// Projects (phase 12)
// ────────────────────────────────────────────────────────────────

const PROJECT_CATEGORIES = new Set(["Residential", "Hospitality", "Commercial", "Retail", "Furniture"]);
const PROJECT_TONES = new Set(["graphite","sand","clay","slate","limestone","charcoal","copper","silver"]);

async function listProjectsAdmin(env: Env, url: URL): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const category = url.searchParams.get("category");
  const includeArchived = url.searchParams.get("includeArchived") === "1";
  const rows = await sql`
    SELECT id, slug, title, location, category, year, cover_image_url, cover_tone,
           featured, sort_order, archived_at, updated_at
    FROM projects
    WHERE (${includeArchived}::boolean OR archived_at IS NULL)
      AND (${category}::text IS NULL OR category = ${category})
    ORDER BY sort_order ASC, title ASC
  `;
  return jsonOk({ rows });
}

async function getProjectAdmin(env: Env, id: string): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const rows = await sql`SELECT * FROM projects WHERE id = ${id}`;
  if (!rows.length) return jsonErr(404, "not_found");
  const images = await sql`
    SELECT id, image_url, alt, tone, sort_order
    FROM project_images
    WHERE project_id = ${id}
    ORDER BY sort_order, created_at
  `;
  return jsonOk({ row: rows[0], images });
}

async function createProjectAdmin(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  if (!body) return jsonErr(400, "invalid_json");
  const draft = coerceProjectDraft(body);
  if (!draft.ok) return jsonErr(400, draft.error);
  const sql = neon(env.DATABASE_URL);
  const dup = await sql`SELECT id FROM projects WHERE slug = ${draft.v.slug}`;
  if (dup.length) return jsonErr(409, "slug_in_use");
  const [row] = await sql`
    INSERT INTO projects (
      slug, title, location, category, year, architect, description,
      cover_tone, cover_image_url, products_used, featured, sort_order,
      meta_title, meta_description
    ) VALUES (
      ${draft.v.slug}, ${draft.v.title}, ${draft.v.location}, ${draft.v.category},
      ${draft.v.year}, ${draft.v.architect}, ${draft.v.description},
      ${draft.v.cover_tone}, ${draft.v.cover_image_url}, ${draft.v.products_used}::jsonb,
      ${draft.v.featured}, ${draft.v.sort_order},
      ${draft.v.meta_title}, ${draft.v.meta_description}
    )
    RETURNING id
  `;
  return jsonOk({ id: row.id });
}

async function updateProjectAdmin(request: Request, env: Env, id: string): Promise<Response> {
  const body = await readJson(request);
  if (!body) return jsonErr(400, "invalid_json");
  const draft = coerceProjectDraft(body);
  if (!draft.ok) return jsonErr(400, draft.error);
  const sql = neon(env.DATABASE_URL);
  const rows = await sql`
    UPDATE projects SET
      slug             = ${draft.v.slug},
      title            = ${draft.v.title},
      location         = ${draft.v.location},
      category         = ${draft.v.category},
      year             = ${draft.v.year},
      architect        = ${draft.v.architect},
      description      = ${draft.v.description},
      cover_tone       = ${draft.v.cover_tone},
      cover_image_url  = ${draft.v.cover_image_url},
      products_used    = ${draft.v.products_used}::jsonb,
      featured         = ${draft.v.featured},
      sort_order       = ${draft.v.sort_order},
      meta_title       = ${draft.v.meta_title},
      meta_description = ${draft.v.meta_description},
      updated_at       = now()
    WHERE id = ${id}
    RETURNING id
  `;
  if (!rows.length) return jsonErr(404, "not_found");
  return jsonOk({ id });
}

async function archiveProjectAdmin(env: Env, id: string): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const rows = await sql`UPDATE projects SET archived_at = now(), updated_at = now() WHERE id = ${id} RETURNING id`;
  if (!rows.length) return jsonErr(404, "not_found");
  return jsonOk({ id });
}

async function setProjectGallery(request: Request, env: Env, projectId: string): Promise<Response> {
  const body = await readJson(request);
  if (!body || !Array.isArray(body.images)) return jsonErr(400, "images_array_required");
  const sql = neon(env.DATABASE_URL);
  const existing = await sql`SELECT id FROM projects WHERE id = ${projectId}`;
  if (!existing.length) return jsonErr(404, "not_found");
  await sql`DELETE FROM project_images WHERE project_id = ${projectId}`;
  let i = 0;
  for (const entry of body.images as Array<{ image_url?: string; alt?: string; tone?: string }>) {
    const imageUrl = typeof entry.image_url === "string" ? entry.image_url.trim() : "";
    const alt = typeof entry.alt === "string" ? entry.alt.trim() : "";
    const tone = typeof entry.tone === "string" && PROJECT_TONES.has(entry.tone) ? entry.tone : "slate";
    // Skip fully empty rows (no image, no alt text)
    if (!imageUrl && !alt) continue;
    i += 10;
    await sql`
      INSERT INTO project_images (project_id, image_url, alt, tone, sort_order)
      VALUES (${projectId}, ${imageUrl || null}, ${alt || null}, ${tone}, ${i})
    `;
  }
  await sql`UPDATE projects SET updated_at = now() WHERE id = ${projectId}`;
  return jsonOk({ id: projectId });
}

interface ProjectDraft {
  slug: string; title: string;
  location: string | null; category: string; year: string | null; architect: string | null;
  description: string | null; cover_tone: string; cover_image_url: string | null;
  products_used: string[]; featured: boolean; sort_order: number;
  meta_title: string | null; meta_description: string | null;
}

function coerceProjectDraft(body: Record<string, unknown>): { ok: true; v: ProjectDraft } | { ok: false; error: string } {
  const slug = s(body.slug);
  const title = s(body.title);
  const category = s(body.category);
  if (!slug || !title || !category) return { ok: false, error: "missing_required_fields" };
  if (!PROJECT_CATEGORIES.has(category)) return { ok: false, error: "invalid_category" };
  if (!/^[a-z0-9-]+$/.test(slug)) return { ok: false, error: "invalid_slug" };
  const cover_tone = s(body.cover_tone) || s((body as { coverTone?: unknown }).coverTone) || "slate";
  if (!PROJECT_TONES.has(cover_tone)) return { ok: false, error: "invalid_cover_tone" };
  return {
    ok: true,
    v: {
      slug, title, category, cover_tone,
      location:        s(body.location),
      year:            s(body.year),
      architect:       s(body.architect),
      description:     s(body.description),
      cover_image_url: s(body.cover_image_url) || s((body as { coverImageUrl?: unknown }).coverImageUrl),
      products_used:   arr(body.products_used || (body as { productsUsed?: unknown }).productsUsed),
      featured:        !!body.featured,
      sort_order:      Number.isFinite(Number(body.sort_order)) ? Number(body.sort_order) : 100,
      meta_title:       capAt(s(body.meta_title) || s((body as { metaTitle?: unknown }).metaTitle), 70),
      meta_description: capAt(s(body.meta_description) || s((body as { metaDescription?: unknown }).metaDescription), 320),
    },
  };
}

// ────────────────────────────────────────────────────────────────
// Blog posts (phase 12)
// ────────────────────────────────────────────────────────────────

async function listPostsAdmin(env: Env, url: URL): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const includeArchived = url.searchParams.get("includeArchived") === "1";
  const category = url.searchParams.get("category");
  const rows = await sql`
    SELECT id, slug, title, description, date, updated, category, image, image_alt,
           published, sort_order, archived_at, updated_at
    FROM blog_posts
    WHERE (${includeArchived}::boolean OR archived_at IS NULL)
      AND (${category}::text IS NULL OR category = ${category})
    ORDER BY date DESC, sort_order ASC
  `;
  return jsonOk({ rows });
}

async function getPostAdmin(env: Env, id: string): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const rows = await sql`SELECT * FROM blog_posts WHERE id = ${id}`;
  if (!rows.length) return jsonErr(404, "not_found");
  return jsonOk({ row: rows[0] });
}

async function createPostAdmin(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  if (!body) return jsonErr(400, "invalid_json");
  const draft = coercePostDraft(body);
  if (!draft.ok) return jsonErr(400, draft.error);
  const sql = neon(env.DATABASE_URL);
  const dup = await sql`SELECT id FROM blog_posts WHERE slug = ${draft.v.slug}`;
  if (dup.length) return jsonErr(409, "slug_in_use");
  const [row] = await sql`
    INSERT INTO blog_posts (
      slug, title, description, body, date, updated, category,
      image, image_alt, meta_title, meta_description, sort_order, published
    ) VALUES (
      ${draft.v.slug}, ${draft.v.title}, ${draft.v.description}, ${draft.v.body},
      ${draft.v.date}, ${draft.v.updated}, ${draft.v.category},
      ${draft.v.image}, ${draft.v.image_alt},
      ${draft.v.meta_title}, ${draft.v.meta_description},
      ${draft.v.sort_order}, ${draft.v.published}
    )
    RETURNING id
  `;
  return jsonOk({ id: row.id });
}

async function updatePostAdmin(request: Request, env: Env, id: string): Promise<Response> {
  const body = await readJson(request);
  if (!body) return jsonErr(400, "invalid_json");
  const draft = coercePostDraft(body);
  if (!draft.ok) return jsonErr(400, draft.error);
  const sql = neon(env.DATABASE_URL);
  const rows = await sql`
    UPDATE blog_posts SET
      slug             = ${draft.v.slug},
      title            = ${draft.v.title},
      description      = ${draft.v.description},
      body             = ${draft.v.body},
      date             = ${draft.v.date},
      updated          = ${draft.v.updated},
      category         = ${draft.v.category},
      image            = ${draft.v.image},
      image_alt        = ${draft.v.image_alt},
      meta_title       = ${draft.v.meta_title},
      meta_description = ${draft.v.meta_description},
      sort_order       = ${draft.v.sort_order},
      published        = ${draft.v.published},
      updated_at       = now()
    WHERE id = ${id}
    RETURNING id
  `;
  if (!rows.length) return jsonErr(404, "not_found");
  return jsonOk({ id });
}

async function archivePostAdmin(env: Env, id: string): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const rows = await sql`UPDATE blog_posts SET archived_at = now(), updated_at = now() WHERE id = ${id} RETURNING id`;
  if (!rows.length) return jsonErr(404, "not_found");
  return jsonOk({ id });
}

interface PostDraft {
  slug: string; title: string;
  description: string | null; body: string | null;
  date: string; updated: string | null; category: string;
  image: string | null; image_alt: string | null;
  meta_title: string | null; meta_description: string | null;
  sort_order: number; published: boolean;
}

function coercePostDraft(body: Record<string, unknown>): { ok: true; v: PostDraft } | { ok: false; error: string } {
  const slug = s(body.slug);
  const title = s(body.title);
  const category = s(body.category);
  const date = s(body.date);
  if (!slug || !title || !category || !date) return { ok: false, error: "missing_required_fields" };
  if (!/^[a-z0-9-]+$/.test(slug)) return { ok: false, error: "invalid_slug" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, error: "invalid_date_format" };
  const updated = s(body.updated);
  if (updated && !/^\d{4}-\d{2}-\d{2}$/.test(updated)) return { ok: false, error: "invalid_updated_format" };
  return {
    ok: true,
    v: {
      slug, title, category, date, updated,
      description:      s(body.description),
      body:             typeof body.body === "string" ? body.body : null,
      image:            s(body.image),
      image_alt:        s(body.image_alt) || s((body as { imageAlt?: unknown }).imageAlt),
      meta_title:       capAt(s(body.meta_title) || s((body as { metaTitle?: unknown }).metaTitle), 70),
      meta_description: capAt(s(body.meta_description) || s((body as { metaDescription?: unknown }).metaDescription), 320),
      sort_order:       Number.isFinite(Number(body.sort_order)) ? Number(body.sort_order) : 100,
      published:        body.published !== false,
    },
  };
}

// ────────────────────────────────────────────────────────────────
// Media (phase 2)
// ────────────────────────────────────────────────────────────────

async function listMedia(env: Env, url: URL): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const search = url.searchParams.get("q");
  const pattern = search ? `%${search.replace(/[%_]/g, (c) => "\\" + c)}%` : null;
  const rows = await sql`
    SELECT id, r2_key, url, original_name, mime_type, byte_size, width, height, alt, created_at
    FROM media
    WHERE (${pattern}::text IS NULL OR
           url ILIKE ${pattern} OR original_name ILIKE ${pattern} OR alt ILIKE ${pattern})
    ORDER BY created_at DESC
    LIMIT 500
  `;
  return jsonOk({ rows });
}

async function uploadMedia(request: Request, env: Env): Promise<Response> {
  if (!env.MEDIA) return jsonErr(503, "r2_not_enabled");

  const contentType = request.headers.get("Content-Type") || "";
  if (!contentType.startsWith("multipart/form-data")) return jsonErr(400, "expected_multipart");

  const form = await request.formData();
  const file = form.get("file");
  const alt = (form.get("alt") as string) || null;
  if (!(file instanceof File)) return jsonErr(400, "file_required");
  if (file.size === 0) return jsonErr(400, "file_empty");
  if (file.size > 10 * 1024 * 1024) return jsonErr(413, "file_too_large");  // 10MB

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 120);
  const key = `uploads/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID().slice(0, 8)}-${safeName}`;

  await env.MEDIA.put(key, file.stream(), {
    httpMetadata: { contentType: file.type || "application/octet-stream" },
  });

  const url = `/media/${key}`;
  const sql = neon(env.DATABASE_URL);
  const [row] = await sql`
    INSERT INTO media (r2_key, url, original_name, mime_type, byte_size, alt)
    VALUES (${key}, ${url}, ${file.name}, ${file.type || null}, ${file.size}, ${alt})
    RETURNING id, r2_key, url, original_name, mime_type, byte_size, alt, created_at
  `;
  return jsonOk({ row });
}

async function patchMedia(request: Request, env: Env, id: string): Promise<Response> {
  const body = await readJson(request);
  if (!body) return jsonErr(400, "invalid_json");
  const alt = typeof body.alt === "string" ? body.alt.slice(0, 500) : null;
  if (alt === null) return jsonErr(400, "nothing_to_update");
  const sql = neon(env.DATABASE_URL);
  const rows = await sql`UPDATE media SET alt = ${alt} WHERE id = ${id} RETURNING id`;
  if (!rows.length) return jsonErr(404, "not_found");
  return jsonOk({ id });
}

async function deleteMedia(env: Env, id: string): Promise<Response> {
  const sql = neon(env.DATABASE_URL);
  const rows = await sql`SELECT r2_key FROM media WHERE id = ${id}`;
  if (!rows.length) return jsonErr(404, "not_found");
  const key = rows[0].r2_key as string | null;
  // Refuse to delete if the image is in use on any product
  const uses = await sql`SELECT 1 FROM product_images WHERE media_id = ${id} LIMIT 1`;
  if (uses.length) return jsonErr(409, "media_in_use");
  if (key && env.MEDIA) await env.MEDIA.delete(key);
  await sql`DELETE FROM media WHERE id = ${id}`;
  return jsonOk({ id });
}

// ────────────────────────────────────────────────────────────────
// CSV export (phase 1)
// ────────────────────────────────────────────────────────────────

async function exportCsv(env: Env, url: URL): Promise<Response> {
  const tableParam = url.searchParams.get("table");
  const table =
    tableParam === "leads" || tableParam === "inquiries" || tableParam === "download-requests"
      ? apiToLeadTable(tableParam)
      : null;
  if (!table) return jsonErr(400, "missing_or_invalid_table");

  const sql = neon(env.DATABASE_URL);
  const rows = await (async () => {
    if (table === "leads") {
      return sql`
        SELECT id, created_at, name, email, phone, company, city, country,
               subject, message, source, status, admin_notes
        FROM leads WHERE archived_at IS NULL ORDER BY created_at DESC`;
    }
    if (table === "inquiries") {
      return sql`
        SELECT id, created_at, name, email, phone, company, message, source, status, admin_notes
        FROM inquiries WHERE archived_at IS NULL ORDER BY created_at DESC`;
    }
    return sql`
      SELECT id, created_at, name, email, phone, company,
             file_slug, file_label, source, status, admin_notes
      FROM download_requests WHERE archived_at IS NULL ORDER BY created_at DESC`;
  })();

  const columns = rows.length ? Object.keys(rows[0]) : [];
  const lines: string[] = [];
  lines.push(columns.map(csvEscape).join(","));
  for (const row of rows) {
    lines.push(columns.map((c) => csvEscape(formatCsvCell(row[c]))).join(","));
  }
  const body = "\uFEFF" + lines.join("\r\n") + "\r\n";
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="stoneart-${tableParam}-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

// ────────────────────────────────────────────────────────────────
// Validation
// ────────────────────────────────────────────────────────────────

interface ProductDraft {
  slug: string; code: string; category: string; name: string;
  collection: string | null; colour_family: string | null; finish: string | null; type_label: string | null;
  short_description: string | null; description: string | null;
  sheet_sizes: string[]; thickness: string | null; weight: string | null; backing: string | null;
  features: string[]; applications: string[];
  featured: boolean; sort_order: number;
  meta_title: string | null; meta_description: string | null;
  focus_keyword: string | null; meta_keywords: string[];
  og_title: string | null; og_description: string | null;
}

function coerceProductDraft(body: Record<string, unknown>): { ok: true; v: ProductDraft } | { ok: false; error: string } {
  const slug = s(body.slug);
  const code = s(body.code);
  const name = s(body.name);
  const category = s(body.category);
  if (!slug || !code || !name || !category) return { ok: false, error: "missing_required_fields" };
  if (category !== "natural-stone" && category !== "poly-stone") return { ok: false, error: "invalid_category" };
  if (!/^[a-z0-9-]+$/.test(slug)) return { ok: false, error: "invalid_slug" };

  return {
    ok: true,
    v: {
      slug, code, category, name,
      collection:       s(body.collection),
      colour_family:    s(body.colour_family) || s((body as { colourFamily?: unknown }).colourFamily),
      finish:           s(body.finish),
      type_label:       s(body.type_label) || s((body as { typeLabel?: unknown }).typeLabel),
      short_description: s(body.short_description) || s((body as { shortDescription?: unknown }).shortDescription),
      description:      s(body.description),
      sheet_sizes:      arr(body.sheet_sizes || (body as { sheetSizes?: unknown }).sheetSizes),
      thickness:        s(body.thickness),
      weight:           s(body.weight),
      backing:          s(body.backing),
      features:         arr(body.features),
      applications:     arr(body.applications),
      featured:         !!body.featured,
      sort_order:       Number.isFinite(Number(body.sort_order)) ? Number(body.sort_order) : 0,
      meta_title:       capAt(s(body.meta_title) || s((body as { metaTitle?: unknown }).metaTitle), 70),
      meta_description: capAt(s(body.meta_description) || s((body as { metaDescription?: unknown }).metaDescription), 320),
      focus_keyword:    s(body.focus_keyword) || s((body as { focusKeyword?: unknown }).focusKeyword),
      meta_keywords:    arr(body.meta_keywords || (body as { metaKeywords?: unknown }).metaKeywords),
      og_title:         capAt(s(body.og_title) || s((body as { ogTitle?: unknown }).ogTitle), 95),
      og_description:   capAt(s(body.og_description) || s((body as { ogDescription?: unknown }).ogDescription), 200),
    },
  };
}

function capAt(v: string | null, max: number): string | null {
  if (v === null) return null;
  return v.length <= max ? v : v.slice(0, max);
}

function s(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const trimmed = v.trim();
  return trimmed || null;
}

function arr(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is string => typeof x === "string" && x.trim().length > 0).map((x) => x.trim());
}

// ────────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────────

function apiToLeadTable(api: string): LeadTable {
  return api === "download-requests" ? "download_requests" : (api as "leads" | "inquiries");
}

async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const data = (await request.json()) as unknown;
    if (data && typeof data === "object" && !Array.isArray(data)) {
      return data as Record<string, unknown>;
    }
  } catch {
    /* fall through */
  }
  return null;
}

function clampInt(v: string | null, min: number, max: number, fallback: number): number {
  if (v === null) return fallback;
  const n = Number.parseInt(v, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function csvEscape(v: string): string {
  if (/[",\r\n]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
  return v;
}

function formatCsvCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

function jsonOk(data: Record<string, unknown>): Response {
  return new Response(JSON.stringify({ ok: true, ...data }), {
    status: 200,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function jsonErr(status: number, code: string): Response {
  return new Response(JSON.stringify({ ok: false, error: code }), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
